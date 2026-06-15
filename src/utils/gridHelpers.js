import {
  PIXELS_PER_INCH,
  GRID_LINE_COLOR,
  GRID_MAJOR_COLOR,
  GRID_DOT_COLOR,
} from "./constants.js";

/**
 * Generate grid data for rendering
 * @param {number} canvasWidth - Canvas width in pixels
 * @param {number} canvasHeight - Canvas height in pixels
 * @param {string} gridMode - Grid mode: "full", "dots", or "off"
 * @returns {object} Object with lines and dots arrays
 */
export function generateGridData(canvasWidth, canvasHeight, gridMode) {
  if (gridMode === "off") {
    return { lines: [], dots: [] };
  }

  const lines = [];
  const dots = [];

  // Generate grid lines (only in "full" mode)
  if (gridMode === "full") {
    // Vertical lines (every 0.5 inch)
    for (let i = 0; i <= canvasWidth; i += PIXELS_PER_INCH / 2) {
      const isInchMark = i % PIXELS_PER_INCH === 0;
      lines.push({
        key: `v-${i}`,
        points: [i, 0, i, canvasHeight],
        stroke: isInchMark ? GRID_MAJOR_COLOR : GRID_LINE_COLOR,
        strokeWidth: isInchMark ? 1 : 0.5,
      });
    }

    // Horizontal lines (every 0.5 inch)
    for (let i = 0; i <= canvasHeight; i += PIXELS_PER_INCH / 2) {
      const isInchMark = i % PIXELS_PER_INCH === 0;
      lines.push({
        key: `h-${i}`,
        points: [0, i, canvasWidth, i],
        stroke: isInchMark ? GRID_MAJOR_COLOR : GRID_LINE_COLOR,
        strokeWidth: isInchMark ? 1 : 0.5,
      });
    }
  }

  // Generate grid dots (in both "full" and "dots" modes)
  if (gridMode === "full" || gridMode === "dots") {
    // Dots at quarter-inch intervals (0.25")
    for (let x = 0; x <= canvasWidth; x += PIXELS_PER_INCH / 4) {
      for (let y = 0; y <= canvasHeight; y += PIXELS_PER_INCH / 4) {
        dots.push({
          key: `dot-${x}-${y}`,
          x,
          y,
          radius: 1,
          fill: GRID_DOT_COLOR,
        });
      }
    }
  }

  return { lines, dots };
}

export const GRID_SNAP_STEP = PIXELS_PER_INCH / 4;

export function snapToGridValue(value, step = GRID_SNAP_STEP) {
  return Math.round(value / step) * step;
}

export function snapPointToGrid(point, step = GRID_SNAP_STEP) {
  return {
    x: snapToGridValue(point.x, step),
    y: snapToGridValue(point.y, step),
  };
}

export function snapShapeToGrid(shape, step = GRID_SNAP_STEP) {
  const snappedPoint = snapPointToGrid(shape, step);
  return {
    ...shape,
    x: snappedPoint.x,
    y: snappedPoint.y,
  };
}

/**
 * Get grid button text based on mode
 * @param {string} gridMode - Grid mode: "full", "dots", or "off"
 * @returns {string} Button text
 */
export function getGridButtonText(gridMode) {
  if (gridMode === "full") return "⊞ Grid: All";
  if (gridMode === "dots") return "⊡ Grid: Dots";
  return "⊡ Grid: Off";
}

/**
 * Cycle through grid modes
 * @param {string} currentMode - Current grid mode
 * @returns {string} Next grid mode
 */
export function cycleGridMode(currentMode) {
  if (currentMode === "full") return "dots";
  if (currentMode === "dots") return "off";
  return "full";
}
