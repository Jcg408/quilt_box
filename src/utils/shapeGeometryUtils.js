/**
 * Shape Geometry Utilities
 * Extract vertices and calculate polygon offsets for precise seam allowance rendering
 * Used for vector-based PDF template generation
 */

import { PIXELS_PER_INCH } from "./constants.js";

const SEAM_ALLOWANCE_INCHES = 0.25;
const SEAM_ALLOWANCE_PIXELS = SEAM_ALLOWANCE_INCHES * PIXELS_PER_INCH;

/**
 * Calculate the perpendicular vector for an edge (CCW orientation)
 * @param {object} p1 - Start point {x, y}
 * @param {object} p2 - End point {x, y}
 * @returns {object} Normalized perpendicular vector {x, y}
 */
function getEdgeNormal(p1, p2) {
  // Edge vector
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  
  // Perpendicular (90° clockwise rotation for CCW winding)
  const perpX = dy;
  const perpY = -dx;
  
  // Normalize
  const length = Math.sqrt(perpX * perpX + perpY * perpY);
  if (length === 0) return { x: 0, y: 0 };
  
  return {
    x: perpX / length,
    y: perpY / length,
  };
}

/**
 * Calculate the signed area of a polygon
 * Positive = counter-clockwise, Negative = clockwise
 * @param {Array<object>} vertices - Array of {x, y} points
 * @returns {number} Signed area
 */
function getSignedArea(vertices) {
  if (!vertices || vertices.length < 3) return 0;
  
  let area = 0;
  for (let i = 0; i < vertices.length; i++) {
    const curr = vertices[i];
    const next = vertices[(i + 1) % vertices.length];
    area += (next.x - curr.x) * (next.y + curr.y);
  }
  return area / 2;
}

/**
 * Find intersection of two lines defined by point + direction
 * @param {object} p1 - Point on line 1
 * @param {object} d1 - Direction of line 1
 * @param {object} p2 - Point on line 2
 * @param {object} d2 - Direction of line 2
 * @returns {object|null} Intersection point {x, y} or null if parallel
 */
function getLineIntersection(p1, d1, p2, d2) {
  // Solve: p1 + t1 * d1 = p2 + t2 * d2
  // p1.x + t1 * d1.x = p2.x + t2 * d2.x
  // p1.y + t1 * d1.y = p2.y + t2 * d2.y
  
  const denominator = d1.x * d2.y - d1.y * d2.x;
  
  if (Math.abs(denominator) < 1e-10) {
    // Lines are parallel
    return null;
  }
  
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  
  const t1 = (dx * d2.y - dy * d2.x) / denominator;
  
  return {
    x: p1.x + t1 * d1.x,
    y: p1.y + t1 * d1.y,
  };
}

/**
 * Calculate offset polygon vertices for seam allowance
 * Uses outward normal vectors for each edge
 * Auto-detects and handles both clockwise and counter-clockwise winding
 * @param {Array<object>} vertices - Array of {x, y} points defining the polygon
 * @param {number} offset - Offset distance in pixels (positive = outward)
 * @returns {Array<object>} Array of offset vertices
 */
export function calculatePolygonOffset(vertices, offset = SEAM_ALLOWANCE_PIXELS) {
  if (!vertices || vertices.length < 3) {
    return [];
  }

  const n = vertices.length;
  const offsetVertices = [];

  // Detect winding order by calculating signed area
  const signedArea = getSignedArea(vertices);
  const isClockwise = signedArea < 0;

  for (let i = 0; i < n; i++) {
    const prevIdx = (i - 1 + n) % n;
    const nextIdx = (i + 1) % n;

    const prev = vertices[prevIdx];
    const curr = vertices[i];
    const next = vertices[nextIdx];

    // Calculate perpendiculars using standard formula
    // This gives outward normals for clockwise polygons
    // and inward normals for counter-clockwise polygons
    const normal1 = getEdgeNormal(prev, curr);
    const normal2 = getEdgeNormal(curr, next);

    // If polygon is counter-clockwise, negate to get outward normals
    const n1 = !isClockwise ? { x: -normal1.x, y: -normal1.y } : normal1;
    const n2 = !isClockwise ? { x: -normal2.x, y: -normal2.y } : normal2;

    // Offset points along their normals
    const p1 = { x: prev.x + n1.x * offset, y: prev.y + n1.y * offset };
    const p2 = { x: curr.x + n1.x * offset, y: curr.y + n1.y * offset };
    const p3 = { x: curr.x + n2.x * offset, y: curr.y + n2.y * offset };
    const p4 = { x: next.x + n2.x * offset, y: next.y + n2.y * offset };

    // Find intersection of the two offset edge lines
    const dir1 = { x: curr.x - prev.x, y: curr.y - prev.y };
    const dir2 = { x: next.x - curr.x, y: next.y - curr.y };

    const intersection = getLineIntersection(p2, dir1, p3, dir2);

    if (intersection) {
      offsetVertices.push(intersection);
    } else {
      // Fallback if lines are parallel
      offsetVertices.push({
        x: curr.x + (n1.x + n2.x) * offset / 2,
        y: curr.y + (n1.y + n2.y) * offset / 2,
      });
    }
  }

  return offsetVertices;
}

/**
 * Extract vertices from a shape object based on its type
 * @param {object} shape - Shape data object
 * @returns {Array<object>} Array of {x, y} vertices in shape coordinate space
 */
export function extractShapeVertices(shape) {
  switch (shape.type) {
    case "rectangle":
    case "square":
      return [
        { x: 0, y: 0 },
        { x: shape.width, y: 0 },
        { x: shape.width, y: shape.height },
        { x: 0, y: shape.height },
      ];

    case "parallelogram": {
      const skew = shape.skewX || 0;
      const skewOffset = Math.tan(skew) * shape.height;
      return [
        { x: 0, y: 0 },
        { x: shape.width + skewOffset, y: 0 },
        { x: shape.width, y: shape.height },
        { x: -skewOffset, y: shape.height },
      ];
    }

    case "right-triangle":
      // Parse SVG path data "M 0 100 L 100 100 L 0 0 Z"
      // or normalized shape.points
      if (shape.points && Array.isArray(shape.points)) {
        // Points array [x1, y1, x2, y2, ...]
        const vertices = [];
        for (let i = 0; i < shape.points.length; i += 2) {
          vertices.push({ x: shape.points[i], y: shape.points[i + 1] });
        }
        return vertices;
      }
      // Fallback: unit right triangle
      return [
        { x: 0, y: shape.height || 100 },
        { x: shape.width || 100, y: shape.height || 100 },
        { x: 0, y: 0 },
      ];

    case "diamond": {
      const w = (shape.width || 100) / 2;
      const h = (shape.height || 120) / 2;
      return [
        { x: w, y: 0 },      // top
        { x: w * 2, y: h },  // right
        { x: w, y: h * 2 },  // bottom
        { x: 0, y: h },      // left
      ];
    }

    case "circle":
    case "quarter-circle":
      // These are handled separately with arc rendering
      return [];

    default:
      return [];
  }
}

/**
 * Build SVG path data from vertices
 * @param {Array<object>} vertices - Array of {x, y} points
 * @returns {string} SVG path data string
 */
export function verticesToSVGPath(vertices) {
  if (!vertices || vertices.length === 0) {
    return "";
  }

  let path = `M ${vertices[0].x} ${vertices[0].y}`;
  for (let i = 1; i < vertices.length; i++) {
    path += ` L ${vertices[i].x} ${vertices[i].y}`;
  }
  path += " Z"; // Close path

  return path;
}

/**
 * Get circle/arc parameters for rendering
 * @param {object} shape - Shape data object
 * @returns {object|null} {centerX, centerY, radius} or null if not a circle-type
 */
export function getCircleParameters(shape) {
  if (shape.type === "circle" || shape.type === "quarter-circle") {
    return {
      centerX: 0,
      centerY: 0,
      radius: shape.radius || 0,
    };
  }
  return null;
}

/**
 * Validate that shape vertices form a valid polygon
 * @param {Array<object>} vertices - Array of {x, y} points
 * @returns {boolean} True if valid polygon
 */
export function isValidPolygon(vertices) {
  if (!Array.isArray(vertices) || vertices.length < 3) {
    return false;
  }
  
  // Check for duplicate consecutive points
  for (let i = 0; i < vertices.length; i++) {
    const curr = vertices[i];
    const next = vertices[(i + 1) % vertices.length];
    
    const dx = next.x - curr.x;
    const dy = next.y - curr.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance < 0.1) {
      return false;
    }
  }
  
  return true;
}
