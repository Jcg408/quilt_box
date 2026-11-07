import { PIXELS_PER_INCH } from "./constants.js";

/**
 * Seam Allowance Utilities
 * Calculates 1/4" (0.25 inch) seam allowance offset around shapes for quilting templates
 * 25 pixels at PIXELS_PER_INCH = 100
 */

const SEAM_ALLOWANCE_INCHES = 0.25;
const SEAM_ALLOWANCE_PIXELS = SEAM_ALLOWANCE_INCHES * PIXELS_PER_INCH;

/**
 * Calculate offset for a rectangle with uniform seam allowance
 * @param {object} shape - Shape object with x, y, width, height, scaleX, scaleY
 * @returns {object} Offset shape geometry with minX, minY, maxX, maxY, offsetPoints
 */
export function getRectangleSeamAllowance(shape) {
  const scaleX = Math.abs(shape.scaleX || 1);
  const scaleY = Math.abs(shape.scaleY || 1);
  const scaledWidth = shape.width * scaleX;
  const scaledHeight = shape.height * scaleY;

  const offset = SEAM_ALLOWANCE_PIXELS;

  return {
    type: shape.type,
    // Sewing line (original)
    sewingLine: {
      minX: shape.x,
      minY: shape.y,
      maxX: shape.x + scaledWidth,
      maxY: shape.y + scaledHeight,
    },
    // Cutting line (with seam allowance)
    cuttingLine: {
      minX: shape.x - offset,
      minY: shape.y - offset,
      maxX: shape.x + scaledWidth + offset,
      maxY: shape.y + scaledHeight + offset,
    },
  };
}

/**
 * Calculate offset for a circle with seam allowance
 * @param {object} shape - Shape object with x, y, radius, scaleX, scaleY
 * @returns {object} Offset geometry with sewing and cutting circles
 */
export function getCircleSeamAllowance(shape) {
  const scaleX = Math.abs(shape.scaleX || 1);
  const scaleY = Math.abs(shape.scaleY || 1);
  const scaledRadius = shape.radius * scaleX;

  const offset = SEAM_ALLOWANCE_PIXELS;

  return {
    type: shape.type,
    sewingLine: {
      cx: shape.x,
      cy: shape.y,
      radius: scaledRadius,
    },
    cuttingLine: {
      cx: shape.x,
      cy: shape.y,
      radius: scaledRadius + offset,
    },
  };
}

/**
 * Calculate offset for a polygon (triangle, hexagon, pentagon, diamond, etc.)
 * Uses simple radial expansion with mitered corners
 * @param {object} shape - Shape object with x, y, radius, sides, scaleX, scaleY, rotation
 * @returns {object} Offset geometry with sewing and cutting polygons
 */
export function getPolygonSeamAllowance(shape) {
  const scaleX = Math.abs(shape.scaleX || 1);
  const scaleY = Math.abs(shape.scaleY || 1);
  const scaledRadius = shape.radius * scaleX;
  const sides = shape.sides || 3;
  const rotation = shape.rotation || 0;

  const offset = SEAM_ALLOWANCE_PIXELS;

  // Generate polygon vertices for sewing line
  const sewingVertices = generatePolygonVertices(
    shape.x,
    shape.y,
    scaledRadius,
    sides,
    rotation
  );

  // Expand vertices radially by seam allowance (miter corners)
  const cuttingVertices = sewingVertices.map((vertex) => {
    // Vector from center to vertex
    const dx = vertex.x - shape.x;
    const dy = vertex.y - shape.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance === 0) return vertex;

    // Expand radially
    const ratio = (distance + offset) / distance;
    return {
      x: shape.x + dx * ratio,
      y: shape.y + dy * ratio,
    };
  });

  return {
    type: shape.type,
    sides,
    sewingLine: {
      vertices: sewingVertices,
      cx: shape.x,
      cy: shape.y,
    },
    cuttingLine: {
      vertices: cuttingVertices,
      cx: shape.x,
      cy: shape.y,
    },
  };
}

/**
 * Calculate offset for a quarter-circle (pie slice)
 * @param {object} shape - Shape object with x, y, radius, angle, scaleX, scaleY, rotation
 * @returns {object} Offset geometry with sewing and cutting lines
 */
export function getQuarterCircleSeamAllowance(shape) {
  const scaleX = Math.abs(shape.scaleX || 1);
  const scaleY = Math.abs(shape.scaleY || 1);
  const scaledRadius = shape.radius * scaleX;
  const angle = shape.angle || 90;
  const rotation = shape.rotation || 0;

  const offset = SEAM_ALLOWANCE_PIXELS;

  const startAngle = (rotation * Math.PI) / 180;
  const endAngle = ((rotation + angle) * Math.PI) / 180;

  return {
    type: shape.type,
    sewingLine: {
      cx: shape.x,
      cy: shape.y,
      radius: scaledRadius,
      startAngle,
      endAngle,
    },
    cuttingLine: {
      cx: shape.x,
      cy: shape.y,
      radius: scaledRadius + offset,
      startAngle,
      endAngle,
    },
  };
}

/**
 * Calculate offset using actual shape.points array from Konva
 * This preserves all transformations and customizations from the rendered shape
 * @param {object} shape - Shape object with points array and x, y offsets
 * @returns {object|null} Offset geometry with sewing and cutting polygons, or null if invalid
 */
export function getShapePointsSeamAllowance(shape) {
  if (!shape.points || !Array.isArray(shape.points) || shape.points.length < 4) {
    return null;
  }

  const offset = SEAM_ALLOWANCE_PIXELS;

  // Extract x and y from flat array: [x1, y1, x2, y2, ...]
  const xs = [];
  const ys = [];
  for (let i = 0; i < shape.points.length; i += 2) {
    xs.push(shape.points[i]);
    ys.push(shape.points[i + 1]);
  }

  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  // Center for radial expansion
  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;

  // Sewing line = original points
  const sewingPoints = [...shape.points];

  // Cutting line = expand vertices radially
  const cuttingPoints = [];
  for (let i = 0; i < xs.length; i++) {
    const dx = xs[i] - centerX;
    const dy = ys[i] - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const expandedDistance = distance + offset;
    const scale = distance > 0 ? expandedDistance / distance : 1;

    cuttingPoints.push(centerX + dx * scale);
    cuttingPoints.push(centerY + dy * scale);
  }

  return {
    type: shape.type,
    sewingLine: {
      points: sewingPoints,
      minX,
      minY,
      maxX,
      maxY,
    },
    cuttingLine: {
      points: cuttingPoints,
      minX: minX - offset,
      minY: minY - offset,
      maxX: maxX + offset,
      maxY: maxY + offset,
    },
  };
}

/**
 * Calculate offset for a line (no seam allowance, but return bounds for positioning)
 * @param {object} shape - Shape object with x, y, points, strokeWidth
 * @returns {object} Offset geometry with line data
 */
export function getLineSeamAllowance(shape) {
  const points = shape.points || [];
  if (points.length < 4) {
    // Not a valid line, return minimal bounds
    return {
      type: shape.type,
      sewingLine: { minX: shape.x, minY: shape.y, maxX: shape.x, maxY: shape.y },
      cuttingLine: { minX: shape.x, minY: shape.y, maxX: shape.x, maxY: shape.y },
    };
  }

  const xs = [];
  const ys = [];
  for (let i = 0; i < points.length; i += 2) {
    xs.push(points[i]);
    ys.push(points[i + 1]);
  }

  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  const offset = SEAM_ALLOWANCE_PIXELS;

  return {
    type: shape.type,
    sewingLine: {
      minX: shape.x + minX,
      minY: shape.y + minY,
      maxX: shape.x + maxX,
      maxY: shape.y + maxY,
    },
    cuttingLine: {
      minX: shape.x + minX - offset,
      minY: shape.y + minY - offset,
      maxX: shape.x + maxX + offset,
      maxY: shape.y + maxY + offset,
    },
  };
}

/**
 * Calculate offset for a path (right-triangle, custom path, etc.)
 * For MVP, use bounding box approach; complex path offsetting deferred to v2
 * @param {object} shape - Shape object with x, y, width, height or points
 * @returns {object} Offset geometry with fallback bounds
 */
export function getPathSeamAllowance(shape) {
  const offset = SEAM_ALLOWANCE_PIXELS;

  let minX = shape.x;
  let minY = shape.y;
  let maxX = shape.x;
  let maxY = shape.y;

  // Try to get bounds from shape dimensions
  if (shape.width !== undefined && shape.height !== undefined) {
    const scaleX = Math.abs(shape.scaleX || 1);
    const scaleY = Math.abs(shape.scaleY || 1);
    maxX = shape.x + shape.width * scaleX;
    maxY = shape.y + shape.height * scaleY;
  } else if (shape.points && Array.isArray(shape.points)) {
    const xs = shape.points.filter((_, i) => i % 2 === 0);
    const ys = shape.points.filter((_, i) => i % 2 === 1);
    if (xs.length > 0 && ys.length > 0) {
      minX = shape.x + Math.min(...xs);
      maxX = shape.x + Math.max(...xs);
      minY = shape.y + Math.min(...ys);
      maxY = shape.y + Math.max(...ys);
    }
  }

  return {
    type: shape.type,
    sewingLine: {
      minX,
      minY,
      maxX,
      maxY,
    },
    cuttingLine: {
      minX: minX - offset,
      minY: minY - offset,
      maxX: maxX + offset,
      maxY: maxY + offset,
    },
  };
}

/**
 * Main entry point: Calculate seam allowance for any shape type
 * @param {object} shape - Shape object
 * @returns {object} Seam allowance data with sewing and cutting line info
 */
export function calculateSeamAllowance(shape) {
  if (!shape || !shape.type) {
    return null;
  }

  // FIRST: Check if shape has actual points array - use those!
  // This preserves all transformations and customizations from the rendered shape
  if (shape.points && Array.isArray(shape.points) && shape.points.length >= 4) {
    const result = getShapePointsSeamAllowance(shape);
    if (result) return result;
  }

  switch (shape.type) {
    case "rectangle":
    case "square":
    case "diamond":
      return getRectangleSeamAllowance(shape);

    case "circle":
      return getCircleSeamAllowance(shape);

    case "quarter-circle":
      return getQuarterCircleSeamAllowance(shape);

    case "triangle":
    case "pentagon":
    case "hexagon":
      return getPolygonSeamAllowance(shape);

    case "line":
      return getLineSeamAllowance(shape);

    case "right-triangle":
    case "path":
    default:
      // Graceful fallback for complex shapes
      return getPathSeamAllowance(shape);
  }
}

/**
 * Helper: Generate polygon vertices in world coordinates
 * @param {number} cx - Center x
 * @param {number} cy - Center y
 * @param {number} radius - Radius from center to vertex
 * @param {number} sides - Number of sides
 * @param {number} rotation - Rotation in degrees
 * @returns {array} Array of {x, y} vertices
 */
function generatePolygonVertices(cx, cy, radius, sides, rotation) {
  const vertices = [];
  const angleStep = (2 * Math.PI) / sides;
  const startAngle = (rotation * Math.PI) / 180;

  for (let i = 0; i < sides; i++) {
    const angle = startAngle + i * angleStep;
    vertices.push({
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    });
  }

  return vertices;
}

/**
 * Convert seam allowance offset in pixels to inches
 * @param {number} pixels - Offset in pixels
 * @returns {number} Offset in inches
 */
export function seamAllowancePixelsToInches(pixels) {
  return pixels / PIXELS_PER_INCH;
}

/**
 * Get seam allowance constant in inches and pixels
 * @returns {object} {inches, pixels}
 */
export function getSeamAllowanceConstants() {
  return {
    inches: SEAM_ALLOWANCE_INCHES,
    pixels: SEAM_ALLOWANCE_PIXELS,
  };
}
