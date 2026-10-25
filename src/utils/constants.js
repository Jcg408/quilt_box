// QuiltBox Constants

// Scale: 100 pixels = 1 inch (provides detail for quilt block design)
export const PIXELS_PER_INCH = 100;

// Canvas size limits (in inches)
export const MIN_CANVAS_SIZE = 2;
export const MAX_CANVAS_SIZE = 24;
export const DEFAULT_CANVAS_SIZE = 4;

// Default colors
export const DEFAULT_FILL_COLOR = "transparent";
export const DEFAULT_STROKE_COLOR = "#0c4d70";
export const DEFAULT_STROKE_WIDTH = 1;

export const RIGHT_TRIANGLE_PATH_DATA = "M 0 100 L 100 100 L 0 0 Z";

// Grid colors
export const GRID_LINE_COLOR = "#d0d0d0";
export const GRID_MAJOR_COLOR = "#a0a0a0";
export const GRID_DOT_COLOR = "#b0b0b0";

// Paste offset
export const PASTE_OFFSET = 70; // pixels
export const QUILT_BOARD_PASTE_OFFSET = 1; // grid cells

// Shape defaults (in inches)
export const DEFAULT_SHAPE_SIZES = {
  circle: { radius: 0.5 },
  "quarter-circle": { radius: 0.5, angle: 90 },
  line: { points: [10, 15, 100, 15], stroke: 1 },
  triangle: { radius: 0.62, sides: 3 },
  "right-triangle": { data: RIGHT_TRIANGLE_PATH_DATA, width: 1, height: 1 },
  diamond: { width: 1, height: 1.3},
  pentagon: { radius: 0.5, sides: 5 },
  hexagon: { radius: 0.5, sides: 6 },
  square: { width: 1, height: 1 },
  rectangle: { width: 1.5, height: 1 },
  parallelogram: { width: 1.5, height: 1, skewX: 0.524 }, // 30 degrees in radians
};

// Transformer configuration
export const TRANSFORMER_CONFIG = {
  anchorSize: 9,
  anchorCornerRadius: 1,
  rotateAnchorOffset: 25,
  rotationSnaps: [0, 45, 90, 135, 180, 225, 270, 315],
  borderStroke: DEFAULT_STROKE_COLOR,
  borderStrokeWidth: 1.5,
  anchorStroke: DEFAULT_STROKE_COLOR,
  anchorFill: "#ffffff",
  anchorStrokeWidth: 1,
};

// Keyboard movement
export const ARROW_KEY_STEP = 1; // pixels
export const ARROW_KEY_STEP_SHIFT = 10; // pixels (with Shift key)
