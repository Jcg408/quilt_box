import {
  PIXELS_PER_INCH,
  DEFAULT_FILL_COLOR,
  DEFAULT_STROKE_COLOR,
  DEFAULT_STROKE_WIDTH,
  DEFAULT_SHAPE_SIZES,
} from "./constants.js";
import { getShapeDimensions } from "./shapeDimensions.js";

/**
 * Create a new shape with default properties
 * @param {string} type - Shape type (circle, square, rectangle, etc.)
 * @param {number} x - X position in pixels
 * @param {number} y - Y position in pixels
 * @returns {object} New shape object
 */
export function createShape(type, x = 100, y = 100) {
  const newShape = {
    id: Date.now(),
    type: type,
    x,
    y,
    fillType: "color",
    fill: DEFAULT_FILL_COLOR,
    fillImageUrl: null,
    fillPatternScale: 1.0,
    fillPatternRepeat: "no-repeat",
    fillPatternOffset: { x: 0, y: 0 },
    fillPatternFlipX: false,
    fillPatternFlipY: false,
    stroke: DEFAULT_STROKE_COLOR,
    strokeWidth: DEFAULT_STROKE_WIDTH,
    rotation: 0,
    scaleX: 1,
    scaleY: 1,
    locked: false,
  };

  // Get default sizes from constants
  const defaults = DEFAULT_SHAPE_SIZES[type];

  // Set dimensions based on type
  if (defaults.radius !== undefined) {
    newShape.radius = defaults.radius * PIXELS_PER_INCH;
  }
  if (defaults.angle !== undefined) {
    newShape.angle = defaults.angle;
  }
  if (defaults.sides !== undefined) {
    newShape.sides = defaults.sides;
  }
  if (defaults.width !== undefined) {
    newShape.width = defaults.width * PIXELS_PER_INCH;
  }
  if (defaults.height !== undefined) {
    newShape.height = defaults.height * PIXELS_PER_INCH;
  }
  if (defaults.skewX !== undefined) {
    newShape.skewX = defaults.skewX;
  }
  if (defaults.points !== undefined) {
    newShape.points = defaults.points;
  }
  if (defaults.data !== undefined) {
    newShape.data = defaults.data;
  }

  // Store original dimensions for reference
  newShape.originalDimensions = getShapeDimensions(newShape);

  return newShape;
}
