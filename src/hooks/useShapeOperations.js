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

  const addShape = (type) => updateShapes([...shapes, createShape(type)]);

  const updateShapeById = (id, updates, options = {}) => {
    const { saveHistory = true } = options;
    updateShapes(updateShape(shapes, id, updates), saveHistory);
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
    updateShapes(updatedShapes);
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

  const moveSelected = (selectedIds, dx, dy) =>
    updateShapes(moveShapes(shapes, selectedIds, dx, dy));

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

    updateShapes(newShapes);
    const container = e.target.getStage().container();
    container.style.cursor = "grab";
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
      };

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
        updatedShape.scaleX = scaleX;
        updatedShape.scaleY = scaleY;
      }

      return updatedShape;
    });

    updateShapes(newShapes);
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
    updateShapes(newShapes);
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
      } else {
        updatedShape.scaleX = shape.scaleX * groupScaleX;
        updatedShape.scaleY = shape.scaleY * groupScaleY;
      }

      return updatedShape;
    });

    groupNode.position({ x: 0, y: 0 });
    groupNode.rotation(0);
    groupNode.scale({ x: 1, y: 1 });
    updateShapes(newShapes);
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
