import { PASTE_OFFSET } from "./constants.js";
import { getShapeDimensions } from "./shapeDimensions.js";

/**
 * Update a specific shape's properties
 * @param {Array} shapes - Array of shapes
 * @param {number} id - Shape ID to update
 * @param {object} updates - Properties to update
 * @returns {Array} New shapes array with updated shape
 */
export function updateShape(shapes, id, updates) {
  return shapes.map((shape) => {
    if (shape.id === id) {
      return { ...shape, ...updates };
    }
    return shape;
  });
}

/**
 * Delete shapes by IDs
 * @param {Array} shapes - Array of shapes
 * @param {Array} selectedIds - IDs to delete
 * @returns {Array} New shapes array without deleted shapes
 */
export function deleteShapes(shapes, selectedIds) {
  return shapes.filter((shape) => !selectedIds.includes(shape.id));
}

/**
 * Copy shapes by IDs
 * @param {Array} shapes - Array of shapes
 * @param {Array} selectedIds - IDs to copy
 * @returns {Array} Copied shapes
 */
export function copyShapes(shapes, selectedIds) {
  return shapes.filter((shape) => selectedIds.includes(shape.id));
}

/**
 * Paste shapes with offset
 * @param {Array} shapes - Current shapes array
 * @param {Array} copiedShapes - Shapes to paste
 * @returns {object} Object with newShapes array and newIds array
 */
export function pasteShapes(shapes, copiedShapes) {
  const now = Date.now();
  const newShapes = copiedShapes.map((copiedShape, index) => {
    const pastedShape = {
      ...copiedShape,
      id: now + index,
      x: copiedShape.x + PASTE_OFFSET,
      y: copiedShape.y + PASTE_OFFSET,
      // Reset scale to 1 to avoid compound scaling issues
      scaleX: 1,
      scaleY: 1,
    };
    // Preserve original dimensions reference
    if (copiedShape.originalDimensions) {
      pastedShape.originalDimensions = { ...copiedShape.originalDimensions };
    } else {
      pastedShape.originalDimensions = getShapeDimensions(pastedShape);
    }
    return pastedShape;
  });
  return {
    shapes: [...shapes, ...newShapes],
    newIds: newShapes.map((s) => s.id),
  };
}
