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

  const updateShapeById = (id, updates) => {
    const newShapes = updateShape(shapes, id, updates);
    setShapes(newShapes);
    saveToHistory(newShapes);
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

  const handleDragEnd = (id, e) => {
    const newShapes = shapes.map((shape) =>
      shape.id === id ? { ...shape, x: e.target.x(), y: e.target.y() } : shape,
    );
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
    handleDragEnd,
    handleTransformEnd,
  };
}
