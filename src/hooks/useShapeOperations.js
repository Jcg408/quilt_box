import { useState } from "react";
import {
  createShape,
  updateShape,
  deleteShapes,
  copyShapes,
  pasteShapes,
  flipShapesHorizontal,
  flipShapesVertical,
  bringToFront as bringToFrontHelper,
  sendToBack as sendToBackHelper,
  bringForward as bringForwardHelper,
  sendBackward as sendBackwardHelper,
  moveShapes,
  ensureAllShapesHaveOriginalDimensions,
} from "../utils/shapeHelpers.js";
import {
  saveToHistory as saveToHistoryHelper,
  undo as undoHelper,
  canUndo as canUndoHelper,
} from "../utils/historyManager.js";
import {
  createPathFromShape,
  restoreOriginalShape,
  scalePathData,
  scalePoints,
} from "../utils/pathHelpers.js";
import { snapShapeToGrid } from "../utils/gridHelpers.js";

const getShapeFallbackBoundingBox = (shape) => {
  if (shape.width !== undefined && shape.height !== undefined) {
    return { x: shape.x, y: shape.y, width: shape.width, height: shape.height };
  }

  if (shape.radius !== undefined) {
    const diameter = shape.radius * 2;
    return {
      x: shape.x - shape.radius,
      y: shape.y - shape.radius,
      width: diameter,
      height: diameter,
    };
  }

  if (shape.points && Array.isArray(shape.points) && shape.points.length > 0) {
    const xs = shape.points.filter((_, index) => index % 2 === 0);
    const ys = shape.points.filter((_, index) => index % 2 === 1);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    return {
      x: shape.x + minX,
      y: shape.y + minY,
      width: maxX - minX,
      height: maxY - minY,
    };
  }

  return { x: shape.x, y: shape.y, width: 0, height: 0 };
};
const getShapeWorldBounds = (shape) => {
  if (shape.width !== undefined && shape.height !== undefined) {
    return {
      minX: shape.x,
      minY: shape.y,
      maxX: shape.x + shape.width,
      maxY: shape.y + shape.height,
    };
  }

  if (shape.radius !== undefined) {
    const diameter = shape.radius * 2;
    return {
      minX: shape.x - shape.radius,
      minY: shape.y - shape.radius,
      maxX: shape.x + shape.radius,
      maxY: shape.y + shape.radius,
    };
  }

  if (shape.points && Array.isArray(shape.points) && shape.points.length > 0) {
    const xs = shape.points.filter((_, index) => index % 2 === 0);
    const ys = shape.points.filter((_, index) => index % 2 === 1);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    return {
      minX: shape.x + minX,
      minY: shape.y + minY,
      maxX: shape.x + maxX,
      maxY: shape.y + maxY,
    };
  }

  return {
    minX: shape.x,
    minY: shape.y,
    maxX: shape.x,
    maxY: shape.y,
  };
};

const getNodeBoundingBox = (node) => {
  return node.getClientRect({
    relativeTo: node.getParent(),
    skipStroke: true,
    skipShadow: true,
  });
};

const getSelectionBounds = (selectedIds, shapes, shapeRefs) => {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  selectedIds.forEach((selectedId) => {
    const shape = shapes.find((s) => s.id === selectedId);
    if (!shape) return;

    const box = getShapeWorldBounds(shape);

    minX = Math.min(minX, box.minX);
    minY = Math.min(minY, box.minY);
    maxX = Math.max(maxX, box.maxX);
    maxY = Math.max(maxY, box.maxY);
  });

  if (minX === Infinity) {
    return null;
  }

  return { minX, minY, maxX, maxY };
};

const clampMovement = (dx, dy, selectedIds, shapes, shapeRefs, canvasWidth, canvasHeight) => {
  if (selectedIds.length === 0 || !canvasWidth || !canvasHeight) {
    return { dx, dy };
  }

  const bounds = getSelectionBounds(selectedIds, shapes, shapeRefs);
  if (!bounds) return { dx, dy };

  const clampedDx = Math.min(Math.max(dx, -bounds.minX), canvasWidth - bounds.maxX);

  const clampedDy = Math.min(Math.max(dy, -bounds.minY), canvasHeight - bounds.maxY);

  return { dx: clampedDx, dy: clampedDy };
};

const bakeShapeGeometry = (shape, scaleX, scaleY) => {
  switch (shape.type) {
    case "rectangle":
    case "square":
      return {
        width: shape.width * scaleX,
        height: shape.height * scaleY,
        scaleX: 1,
        scaleY: 1,
      };
    case "parallelogram":
      return {
        width: shape.width * scaleX,
        height: shape.height * scaleY,
        skewX: shape.skewX,
        skewY: shape.skewY,
        scaleX: 1,
        scaleY: 1,
      };
    case "diamond":
      return {
        width: shape.width * scaleX,
        height: shape.height * scaleY,
        scaleX: 1,
        scaleY: 1,
      };
    case "circle":
    case "triangle":
    case "hexagon":
    case "pentagon":
    case "quarter-circle":
      if (scaleX === scaleY) {
        return {
          radius: shape.radius * scaleX,
          scaleX: 1,
          scaleY: 1,
        };
      }
      return {
        radius: shape.radius,
        scaleX,
        scaleY,
      };
    case "line":
      return {
        points: scalePoints(shape.points, scaleX, scaleY),
        scaleX: 1,
        scaleY: 1,
      };
    case "right-triangle":
    case "path":
      if (scaleX === scaleY) {
        return {
          data: scalePathData(shape.data, scaleX, scaleY),
          scaleX: 1,
          scaleY: 1,
        };
      }
      return {
        scaleX,
        scaleY,
      };
    default:
      return {
        scaleX: shape.scaleX * scaleX,
        scaleY: shape.scaleY * scaleY,
      };
  }
};

export function useShapeOperations(clearSelection, options = {}) {
  const { snapToGrid = false } = options;
  const [shapes, setShapesRaw] = useState([]);
  const [copiedShapes, setCopiedShapes] = useState([]);
  const [history, setHistory] = useState([[]]);
  const [historyStep, setHistoryStep] = useState(0);

  // Wrapper to ensure all shapes have originalDimensions when they're set
  const setShapes = (newShapes) => {
    const validatedShapes = ensureAllShapesHaveOriginalDimensions(newShapes);
    setShapesRaw(validatedShapes);
  };

  const maybeSnapShape = (shape) => (snapToGrid ? snapShapeToGrid(shape) : shape);

  const maybeSnapShapesById = (nextShapes, shapeIds) => {
    if (!snapToGrid || shapeIds.length === 0) {
      return nextShapes;
    }

    return nextShapes.map((shape) =>
      shapeIds.includes(shape.id) ? snapShapeToGrid(shape) : shape,
    );
  };

  const saveToHistory = (newShapes) => {
    const { history: newHistory, step: newStep } = saveToHistoryHelper(
      history,
      historyStep,
      newShapes,
    );
    setHistory(newHistory);
    setHistoryStep(newStep);
  };

  const updateShapes = (newShapes, saveHistory = true) => {
    setShapes(newShapes);
    if (saveHistory) {
      saveToHistory(newShapes);
    }
    return newShapes;
  };

  const withSelectedIds = (action) => (selectedIds) => {
    if (selectedIds.length === 0) return;
    updateShapes(action(shapes, selectedIds));
  };

  const addShape = (type) => {
    const newShape = createShape(type);
    updateShapes([...shapes, maybeSnapShape(newShape)]);
    return newShape.id;
  };

  const updateShapeById = (id, updates, options = {}) => {
    const { saveHistory = true } = options;
    updateShapes(updateShape(shapes, id, updates), saveHistory);
  };

  const updateShapesByIds = (selectedIds, updates, options = {}) => {
    if (!selectedIds || selectedIds.length === 0) return;
    const { saveHistory = true } = options;
    const newShapes = shapes.map((shape) =>
      selectedIds.includes(shape.id) ? { ...shape, ...updates } : shape,
    );
    updateShapes(newShapes, saveHistory);
  };

  const deleteSelected = (selectedIds) => {
    if (selectedIds.length === 0) return;
    const newShapes = deleteShapes(shapes, selectedIds);
    updateShapes(newShapes);
    clearSelection();
  };

  const copySelected = (selectedIds) => {
    if (selectedIds.length === 0) return;
    const shapesToCopy = copyShapes(shapes, selectedIds);
    if (shapesToCopy.length > 0) {
      setCopiedShapes(shapesToCopy);
    }
  };

  const paste = (setSelectedIds) => {
    if (copiedShapes.length === 0) return;
    const { shapes: updatedShapes, newIds } = pasteShapes(shapes, copiedShapes);
    updateShapes(maybeSnapShapesById(updatedShapes, newIds));
    setSelectedIds(newIds);
  };

  const undo = () => {
    const result = undoHelper(history, historyStep);
    if (!result) return;
    setHistoryStep(result.step);
    setShapes(result.shapes);
    clearSelection();
  };

  const flipHorizontal = withSelectedIds(flipShapesHorizontal);
  const flipVertical = withSelectedIds(flipShapesVertical);
  const bringToFront = withSelectedIds(bringToFrontHelper);
  const sendToBack = withSelectedIds(sendToBackHelper);
  const bringForward = withSelectedIds(bringForwardHelper);
  const sendBackward = withSelectedIds(sendBackwardHelper);

  const moveSelected = (selectedIds, dx, dy, shapeRefs, canvasWidth, canvasHeight) => {
    const movement = clampMovement(
      dx,
      dy,
      selectedIds,
      shapes,
      shapeRefs,
      canvasWidth,
      canvasHeight,
    );
    if (movement.dx === 0 && movement.dy === 0) return;
    updateShapes(
      maybeSnapShapesById(moveShapes(shapes, selectedIds, movement.dx, movement.dy), selectedIds),
    );
  };

  const convertToPath = (selectedIds, setSelectedIds) => {
    if (selectedIds.length === 0) return null;

    const newPathIds = [];
    const newShapes = shapes.map((shape) => {
      if (!selectedIds.includes(shape.id)) return shape;
      if (shape.type === "path") {
        newPathIds.push(shape.id);
        return shape;
      }

      const pathShape = createPathFromShape(shape);
      if (pathShape) {
        newPathIds.push(pathShape.id);
        return pathShape;
      }
      return shape;
    });

    updateShapes(newShapes);
    if (newPathIds.length > 0 && setSelectedIds) {
      setSelectedIds(newPathIds);
    }
    return newPathIds;
  };

  const clearPath = (selectedIds) => {
    if (selectedIds.length === 0) return;

    const clearedShapes = shapes.map((shape) => {
      if (!selectedIds.includes(shape.id)) return shape;
      if (shape.type !== "path") return shape;

      const restored = restoreOriginalShape(shape);
      if (restored) {
        return restored;
      }
      return shape;
    });

    updateShapes(clearedShapes);
  };

  const handleDragMove = (id, e, selectedIds = [], shapeRefs) => {
    if (selectedIds.length <= 1) return;

    const draggedNode = e.target;
    const draggedShape = shapes.find((s) => s.id === id);
    if (!draggedShape) return;

    const deltaX = draggedNode.x() - draggedShape.x;
    const deltaY = draggedNode.y() - draggedShape.y;

    selectedIds.forEach((selectedId) => {
      if (selectedId === id) return;
      const node = shapeRefs.current[selectedId];
      const shape = shapes.find((s) => s.id === selectedId);
      if (node && shape && !shape.locked) {
        node.x(shape.x + deltaX);
        node.y(shape.y + deltaY);
      }
    });
  };

  const handleDragEnd = (id, e, selectedIds = []) => {
    const draggedShape = shapes.find((s) => s.id === id);
    if (!draggedShape) return;

    const deltaX = e.target.x() - draggedShape.x;
    const deltaY = e.target.y() - draggedShape.y;

    const newShapes = shapes.map((shape) =>
      selectedIds.includes(shape.id)
        ? { ...shape, x: shape.x + deltaX, y: shape.y + deltaY }
        : shape,
    );

    updateShapes(maybeSnapShapesById(newShapes, [id]));
    const container = e.target.getStage().container();
    container.style.cursor = "crosshair";
  };

  const handleTransformEnd = (id, e) => {
    const node = e.target;
    const scaleX = node.scaleX();
    const scaleY = node.scaleY();

    const newShapes = shapes.map((shape) => {
      if (shape.id !== id) return shape;

      const updatedShape = {
        ...shape,
        x: node.x(),
        y: node.y(),
        rotation: node.rotation(),
        ...bakeShapeGeometry(shape, scaleX, scaleY),
      };

      if (
        shape.type === "rectangle" ||
        shape.type === "square" ||
        shape.type === "parallelogram" ||
        shape.type === "circle" ||
        shape.type === "triangle" ||
        shape.type === "hexagon" ||
        shape.type === "pentagon" ||
        shape.type === "quarter-circle" ||
        shape.type === "line" ||
        shape.type === "right-triangle" ||
        shape.type === "diamond" ||
        shape.type === "path"
      ) {
        node.scaleX(1);
        node.scaleY(1);
      }

      return updatedShape;
    });

    updateShapes(maybeSnapShapesById(newShapes, [id]));
  };

  const handleGroupDragEnd = (transformingIds, groupNode) => {
    if (transformingIds.length === 0) return;

    const deltaX = groupNode.x();
    const deltaY = groupNode.y();

    const newShapes = shapes.map((shape) =>
      transformingIds.includes(shape.id)
        ? { ...shape, x: shape.x + deltaX, y: shape.y + deltaY }
        : shape,
    );

    groupNode.position({ x: 0, y: 0 });
    updateShapes(maybeSnapShapesById(newShapes, transformingIds));
  };

  const handleGroupTransformEnd = (transformingIds, groupNode, shapeRefs) => {
    if (transformingIds.length === 0) return;

    const groupScaleX = groupNode.scaleX();
    const groupScaleY = groupNode.scaleY();
    const groupRotation = groupNode.rotation();

    const newShapes = shapes.map((shape) => {
      if (!transformingIds.includes(shape.id)) return shape;
      const shapeNode = shapeRefs.current[shape.id];
      if (!shapeNode) return shape;

      const absPos = shapeNode.getAbsolutePosition();
      const updatedShape = {
        ...shape,
        x: absPos.x,
        y: absPos.y,
        rotation: shape.rotation + groupRotation,
      };

      if (shape.type === "rectangle" || shape.type === "square") {
        updatedShape.width = shape.width * groupScaleX;
        updatedShape.height = shape.height * groupScaleY;
      } else if (shape.type === "parallelogram") {
        updatedShape.width = shape.width * groupScaleX;
        updatedShape.height = shape.height * groupScaleY;
        updatedShape.skewX = shapeNode.skewX();
        updatedShape.skewY = shapeNode.skewY();
      } else if (shape.type === "diamond") {
        updatedShape.width = shape.width * groupScaleX;
        updatedShape.height = shape.height * groupScaleY;
        updatedShape.scaleX = 1;
        updatedShape.scaleY = 1;
      } else {
        const baked = bakeShapeGeometry(shape, groupScaleX, groupScaleY);
        updatedShape.scaleX = baked.scaleX ?? shape.scaleX * groupScaleX;
        updatedShape.scaleY = baked.scaleY ?? shape.scaleY * groupScaleY;
        if (baked.radius !== undefined) updatedShape.radius = baked.radius;
        if (baked.points !== undefined) updatedShape.points = baked.points;
        if (baked.data !== undefined) updatedShape.data = baked.data;
      }

      return updatedShape;
    });

    groupNode.position({ x: 0, y: 0 });
    groupNode.rotation(0);
    groupNode.scale({ x: 1, y: 1 });
    updateShapes(maybeSnapShapesById(newShapes, transformingIds));
  };

  return {
    shapes,
    copiedShapes,
    canUndo: canUndoHelper(historyStep),
    addShape,
    updateShapeById,
    updateShapesByIds,
    deleteSelected,
    copySelected,
    paste,
    undo,
    flipHorizontal,
    flipVertical,
    bringToFront,
    sendToBack,
    bringForward,
    sendBackward,
    moveSelected,
    convertToPath,
    clearPath,
    handleDragMove,
    handleDragEnd,
    handleTransformEnd,
    handleGroupDragEnd,
    handleGroupTransformEnd,
    setShapes,
    saveToHistory,
  };
}
