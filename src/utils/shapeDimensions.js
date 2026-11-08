import { PIXELS_PER_INCH } from "./constants.js";

/**
 * Calculate bounding box dimensions from SVG path data
 * @param {string} pathData - SVG path data string
 * @returns {object} Object with minX, minY, maxX, maxY, width, height
 */
function calculatePathBoundingBox(pathData) {
  if (!pathData) {
    return { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0 };
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  // Parse the path data to extract all coordinates
  const commandRegex = /([MLHVCSQTAZ])([^MLHVCSQTAZ]*)/gi;
  let match;

  while ((match = commandRegex.exec(pathData)) !== null) {
    const type = match[1].toUpperCase();
    const args = match[2]
      .trim()
      .split(/[\s,]+/)
      .filter(Boolean)
      .map(parseFloat);

    // Extract x, y coordinates based on command type
    // Most commands have coordinates in pairs: x, y
    for (let i = 0; i < args.length; i += 2) {
      const x = args[i];
      const y = args[i + 1];
      if (!isNaN(x) && !isNaN(y)) {
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
    }
  }

  // Handle case where no valid coordinates were found
  if (!isFinite(minX)) {
    return { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0 };
  }

  return {
    minX,
    minY,
    maxX,
    maxY,
    width: maxX - minX,
    height: maxY - minY,
  };
}

/**
 * Get current shape dimensions in inches
 * @param {object} shape - Shape object
 * @returns {object} Object with current dimensions
 */
export function getShapeDimensions(shape) {
  const dims = {
    type: shape.type,
  };

  if (shape.type === "path" && shape.data) {
    // For path shapes, calculate bounding box from path data
    const bbox = calculatePathBoundingBox(shape.data);
    const scaleX = Math.abs(shape.scaleX || 1);
    const scaleY = Math.abs(shape.scaleY || 1);
    
    if (bbox.width > 0 || bbox.height > 0) {
      dims.width = (bbox.width * scaleX) / PIXELS_PER_INCH;
      dims.height = (bbox.height * scaleY) / PIXELS_PER_INCH;
    }
  } else if (shape.width !== undefined && shape.height !== undefined) {
    const scaleX = Math.abs(shape.scaleX || 1);
    const scaleY = Math.abs(shape.scaleY || 1);
    dims.width = (shape.width * scaleX) / PIXELS_PER_INCH;
    dims.height = (shape.height * scaleY) / PIXELS_PER_INCH;
  } else if (shape.radius !== undefined) {
    const scaleX = Math.abs(shape.scaleX || 1);
    const scaleY = Math.abs(shape.scaleY || 1);
    
    // For triangles (equilateral), show side length instead of radius
    if (shape.type === "triangle" && shape.sides === 3) {
      const scaledRadius = shape.radius * scaleX;
      dims.sideLength = (scaledRadius * Math.sqrt(3)) / PIXELS_PER_INCH;
    } else {
      dims.radius = (shape.radius * scaleX) / PIXELS_PER_INCH;
      if (scaleX !== scaleY) {
        dims.radiusY = (shape.radius * scaleY) / PIXELS_PER_INCH;
      }
    }
  }

  return dims;
}

/**
 * Get original shape dimensions in inches
 * @param {object} shape - Shape object
 * @returns {object} Object with original dimensions
 */
export function getShapeOriginalDimensions(shape) {
  if (shape.originalDimensions) {
    return shape.originalDimensions;
  }
  return getShapeDimensions(shape);
}

/**
 * Format dimension display string
 * @param {object} shape - Shape object
 * @returns {string} Formatted dimension string
 */
export function formatShapeDimensions(shape) {
  const current = getShapeDimensions(shape);
  const original = getShapeOriginalDimensions(shape);

  if (current.width !== undefined && current.height !== undefined) {
    const widthStr = current.width.toFixed(2);
    const heightStr = current.height.toFixed(2);
    const widthOrig = original.width.toFixed(2);
    const heightOrig = original.height.toFixed(2);

    return `${widthStr}" × ${heightStr}" (orig: ${widthOrig}" × ${heightOrig}")`;
  } else if (current.radius !== undefined) {
    const radiusStr = current.radius.toFixed(2);
    const radiusOrig = original.radius.toFixed(2);

    if (current.radiusY !== undefined) {
      const radiusYStr = current.radiusY.toFixed(2);
      return `R: ${radiusStr}" × ${radiusYStr}" (orig: ${radiusOrig}")`;
    }
    return `R: ${radiusStr}" (orig: ${radiusOrig}")`;
  }

  return "";
}

/**
 * Ensure shape has originalDimensions property
 * Used when loading shapes from storage that might not have this property
 * @param {object} shape - Shape object
 * @returns {object} Shape with originalDimensions ensured
 */
export function ensureShapeHasOriginalDimensions(shape) {
  if (!shape.originalDimensions) {
    return {
      ...shape,
      originalDimensions: getShapeDimensions(shape),
    };
  }
  return shape;
}

/**
 * Ensure all shapes have originalDimensions property
 * @param {Array} shapes - Array of shapes
 * @returns {Array} Shapes array with originalDimensions ensured
 */
export function ensureAllShapesHaveOriginalDimensions(shapes) {
  return shapes.map(ensureShapeHasOriginalDimensions);
}
