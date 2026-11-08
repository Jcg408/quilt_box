/**
 * Barrel export file for shape utilities
 * Re-exports functions from specialized shape modules for backwards compatibility
 */

export { createShape } from "./shapeCreation.js";
export {
  getShapeDimensions,
  getShapeOriginalDimensions,
  formatShapeDimensions,
  ensureShapeHasOriginalDimensions,
  ensureAllShapesHaveOriginalDimensions,
} from "./shapeDimensions.js";
export {
  updateShape,
  deleteShapes,
  copyShapes,
  pasteShapes,
} from "./shapeOperations.js";
export {
  flipShapesHorizontal,
  flipShapesVertical,
  bringToFront,
  sendToBack,
  bringForward,
  sendBackward,
  moveShapes,
} from "./shapeTransform.js";
