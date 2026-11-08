/**
 * Barrel export file for path utilities
 * Re-exports functions from specialized path modules for backwards compatibility
 */

export {
  convertShapeToPath,
  createPathFromShape,
  restoreOriginalShape,
} from "./pathConversion.js";

export {
  parsePathData,
  isValidPathData,
  commandsToPathData,
  scalePoints,
  scalePathData,
} from "./pathParsing.js";

export {
  extractAnchorPoints,
  updateCommandsFromAnchors,
  addAnchorPoint,
  addAnchorPointAtPosition,
  deleteAnchorPoint,
} from "./pathAnchors.js";
