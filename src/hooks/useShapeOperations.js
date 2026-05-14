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
} from "../utils/shapeHelpers.js";
import {
  saveToHistory as saveToHistoryHelper,
  undo as undoHelper,
  canUndo as canUndoHelper,
} from "../utils/historyManager.js";
import { createPathFromShape } from "../utils/pathHelpers.js";

export function useShapeOperations(clearSelection) {
  const [shapes, setShapes] = useState([]);
  const [copiedShapes, setCopiedShapes] = useState([]);
  const [history, setHistory] = useState([[]]);
  const [historyStep, setHistoryStep] = useState(0);

  const saveToHistory = (newShapes) => {
    const { history: newHistory, step: newStep } = saveToHistoryHelper(
      history,
      historyStep,
      newShapes,
    );
    setHistory(newHistory);
    setHistoryStep(newStep);
  };

  const addShape = (type) => {
    const newShape = createShape(type);
    const newShapes = [...shapes, newShape];
    setShapes(newShapes);
    saveToHistory(newShapes);
  };

  const updateShapeById = (id, updates, options = {}) => {
    const { saveHistory = true } = options;
    const newShapes = updateShape(shapes, id, updates);
    setShapes(newShapes);
    if (saveHistory) {
      saveToHistory(newShapes);
    }
  };

  const deleteSelected = (selectedIds) => {
    if (selectedIds.length > 0) {
      const newShapes = deleteShapes(shapes, selectedIds);
      setShapes(newShapes);
      saveToHistory(newShapes);
      clearSelection();
    }
  };

  const copySelected = (selectedIds) => {
    if (selectedIds.length > 0) {
      const shapesToCopy = copyShapes(shapes, selectedIds);
      if (shapesToCopy.length > 0) {
        setCopiedShapes(shapesToCopy);
      }
    }
  };

  const paste = (setSelectedIds) => {
    if (copiedShapes.length > 0) {
      const { shapes: updatedShapes, newIds } = pasteShapes(
        shapes,
        copiedShapes,
      );
      setShapes(updatedShapes);
      saveToHistory(updatedShapes);
      setSelectedIds(newIds);
    }
  };

  const undo = () => {
    const result = undoHelper(history, historyStep);
    if (result) {
      setHistoryStep(result.step);
      setShapes(result.shapes);
      clearSelection();
    }
  };

  const flipHorizontal = (selectedIds) => {
    if (selectedIds.length === 0) return;
    const newShapes = flipShapesHorizontal(shapes, selectedIds);
    setShapes(newShapes);
    saveToHistory(newShapes);
  };

  const flipVertical = (selectedIds) => {
    if (selectedIds.length === 0) return;
    const newShapes = flipShapesVertical(shapes, selectedIds);
    setShapes(newShapes);
    saveToHistory(newShapes);
  };

  const bringToFront = (selectedIds) => {
    if (selectedIds.length === 0) return;
    const newShapes = bringToFrontHelper(shapes, selectedIds);
    setShapes(newShapes);
    saveToHistory(newShapes);
  };

  const sendToBack = (selectedIds) => {
    if (selectedIds.length === 0) return;
    const newShapes = sendToBackHelper(shapes, selectedIds);
    setShapes(newShapes);
    saveToHistory(newShapes);
  };

  const bringForward = (selectedIds) => {
    if (selectedIds.length === 0) return;
    const newShapes = bringForwardHelper(shapes, selectedIds);
    setShapes(newShapes);
    saveToHistory(newShapes);
  };

  const sendBackward = (selectedIds) => {
    if (selectedIds.length === 0) return;
    const newShapes = sendBackwardHelper(shapes, selectedIds);
    setShapes(newShapes);
    saveToHistory(newShapes);
  };

  const moveSelected = (selectedIds, dx, dy) => {
    const updatedShapes = moveShapes(shapes, selectedIds, dx, dy);
    setShapes(updatedShapes);
    saveToHistory(updatedShapes);
  };

  const convertToPath = (selectedIds, setSelectedIds) => {
    if (selectedIds.length === 0) return null;

    const newPathIds = [];
    const newShapes = shapes.map((shape) => {
      if (selectedIds.includes(shape.id)) {
        // Skip if already a path
        if (shape.type === "path") {
          newPathIds.push(shape.id);
          return shape;
        }

        // Convert to path
        const pathShape = createPathFromShape(shape);
        if (pathShape) {
          newPathIds.push(pathShape.id);
          return pathShape;
        }
        return shape; // Keep original if conversion fails
      }
      return shape;
    });

    setShapes(newShapes);
    saveToHistory(newShapes);

    // Update selection to the new path IDs
    if (newPathIds.length > 0 && setSelectedIds) {
      setSelectedIds(newPathIds);
    }

    return newPathIds;
  };

  const handleDragMove = (id, e, selectedIds = [], shapeRefs) => {
    // Only sync if multiple shapes are selected
    if (selectedIds.length <= 1) return;

    const draggedNode = e.target;
    const draggedShape = shapes.find((s) => s.id === id);
    if (!draggedShape) return;

    // Calculate how much the dragged shape has moved from its original position
    const deltaX = draggedNode.x() - draggedShape.x;
    const deltaY = draggedNode.y() - draggedShape.y;

    // Update positions of all other selected shapes in real-time
    selectedIds.forEach((selectedId) => {
      if (selectedId !== id && shapeRefs.current[selectedId]) {
        const shape = shapes.find((s) => s.id === selectedId);
        if (shape && !shape.locked) {
          const node = shapeRefs.current[selectedId];
          node.x(shape.x + deltaX);
          node.y(shape.y + deltaY);
        }
      }
    });
  };

  const handleDragEnd = (id, e, selectedIds = []) => {
    const draggedShape = shapes.find((s) => s.id === id);
    if (!draggedShape) return;

    // Calculate how much the dragged shape moved
    const deltaX = e.target.x() - draggedShape.x;
    const deltaY = e.target.y() - draggedShape.y;

    // If multiple shapes are selected, move them all by the same delta
    const newShapes = shapes.map((shape) => {
      if (selectedIds.includes(shape.id)) {
        return {
          ...shape,
          x: shape.x + deltaX,
          y: shape.y + deltaY,
        };
      }
      return shape;
    });

    setShapes(newShapes);
    saveToHistory(newShapes);

    // Reset cursor to grab (if still hovering over shape)
    const container = e.target.getStage().container();
    container.style.cursor = "grab";
  };

  const handleTransformEnd = (id, e) => {
    const node = e.target;
    const scaleX = node.scaleX();
    const scaleY = node.scaleY();

    const newShapes = shapes.map((shape) => {
      if (shape.id === id) {
        const updatedShape = {
          ...shape,
          x: node.x(),
          y: node.y(),
          rotation: node.rotation(),
        };

        // For shapes with width/height, apply scale and reset to 1
        if (shape.type === "rectangle" || shape.type === "square") {
          node.scaleX(1);
          node.scaleY(1);
          updatedShape.width = shape.width * scaleX;
          updatedShape.height = shape.height * scaleY;
        } else if (shape.type === "parallelogram") {
          node.scaleX(1);
          node.scaleY(1);
          updatedShape.width = shape.width * scaleX;
          updatedShape.height = shape.height * scaleY;
          updatedShape.skewX = node.skewX();
          updatedShape.skewY = node.skewY();
        } else {
          // For shapes with radius, keep the scale for free sizing
          updatedShape.scaleX = scaleX;
          updatedShape.scaleY = scaleY;
        }

        return updatedShape;
      }
      return shape;
    });

    setShapes(newShapes);
    saveToHistory(newShapes);
  };

  const handleGroupDragEnd = (transformingIds, groupNode, shapeRefs) => {
    // Calculate how much the group moved
    const deltaX = groupNode.x();
    const deltaY = groupNode.y();

    // Update all shapes in the group by the delta
    const newShapes = shapes.map((shape) => {
      if (transformingIds.includes(shape.id)) {
        return {
          ...shape,
          x: shape.x + deltaX,
          y: shape.y + deltaY,
        };
      }
      return shape;
    });

    // Reset group position
    groupNode.position({ x: 0, y: 0 });

    setShapes(newShapes);
    saveToHistory(newShapes);
  };

  const handleGroupTransformEnd = (transformingIds, groupNode, shapeRefs) => {
    // Get group transform properties
    const groupScaleX = groupNode.scaleX();
    const groupScaleY = groupNode.scaleY();
    const groupRotation = groupNode.rotation();
    const groupX = groupNode.x();
    const groupY = groupNode.y();

    // Update each shape with its absolute transform
    const newShapes = shapes.map((shape) => {
      if (transformingIds.includes(shape.id)) {
        const shapeNode = shapeRefs.current[shape.id];
        if (!shapeNode) return shape;

        // Get absolute position (combines group and shape transforms)
        const absPos = shapeNode.getAbsolutePosition();

        const updatedShape = {
          ...shape,
          x: absPos.x,
          y: absPos.y,
          rotation: shape.rotation + groupRotation,
        };

        // Apply scale based on shape type
        if (shape.type === "rectangle" || shape.type === "square") {
          updatedShape.width = shape.width * groupScaleX;
          updatedShape.height = shape.height * groupScaleY;
        } else if (shape.type === "parallelogram") {
          updatedShape.width = shape.width * groupScaleX;
          updatedShape.height = shape.height * groupScaleY;
          updatedShape.skewX = shapeNode.skewX();
          updatedShape.skewY = shapeNode.skewY();
        } else {
          // For shapes with radius, apply scale
          updatedShape.scaleX = shape.scaleX * groupScaleX;
          updatedShape.scaleY = shape.scaleY * groupScaleY;
        }

        return updatedShape;
      }
      return shape;
    });

    // Reset group transform
    groupNode.position({ x: 0, y: 0 });
    groupNode.rotation(0);
    groupNode.scale({ x: 1, y: 1 });

    setShapes(newShapes);
    saveToHistory(newShapes);
  };

  return {
    shapes,
    copiedShapes,
    canUndo: canUndoHelper(historyStep),
    addShape,
    updateShapeById,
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
    handleDragMove,
    handleDragEnd,
    handleTransformEnd,
    handleGroupDragEnd,
    handleGroupTransformEnd,
  };
}
