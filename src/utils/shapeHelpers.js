import {
  PIXELS_PER_INCH,
  DEFAULT_FILL_COLOR,
  DEFAULT_STROKE_COLOR,
  DEFAULT_STROKE_WIDTH,
  DEFAULT_SHAPE_SIZES,
  PASTE_OFFSET,
} from "./constants.js";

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

/**
 * Flip shapes horizontally
 * @param {Array} shapes - Array of shapes
 * @param {Array} selectedIds - IDs to flip
 * @returns {Array} New shapes array with flipped shapes
 */
export function flipShapesHorizontal(shapes, selectedIds) {
  return shapes.map((shape) => {
    if (selectedIds.includes(shape.id)) {
      return { ...shape, scaleX: shape.scaleX * -1 };
    }
    return shape;
  });
}

/**
 * Flip shapes vertically
 * @param {Array} shapes - Array of shapes
 * @param {Array} selectedIds - IDs to flip
 * @returns {Array} New shapes array with flipped shapes
 */
export function flipShapesVertical(shapes, selectedIds) {
  return shapes.map((shape) => {
    if (selectedIds.includes(shape.id)) {
      return { ...shape, scaleY: shape.scaleY * -1 };
    }
    return shape;
  });
}

/**
 * Move shapes to front (top layer)
 * @param {Array} shapes - Array of shapes
 * @param {Array} selectedIds - IDs to move
 * @returns {Array} New shapes array with reordered shapes
 */
export function bringToFront(shapes, selectedIds) {
  const selected = shapes.filter((s) => selectedIds.includes(s.id));
  const others = shapes.filter((s) => !selectedIds.includes(s.id));
  return [...others, ...selected];
}

/**
 * Move shapes to back (bottom layer)
 * @param {Array} shapes - Array of shapes
 * @param {Array} selectedIds - IDs to move
 * @returns {Array} New shapes array with reordered shapes
 */
export function sendToBack(shapes, selectedIds) {
  const selected = shapes.filter((s) => selectedIds.includes(s.id));
  const others = shapes.filter((s) => !selectedIds.includes(s.id));
  return [...selected, ...others];
}

/**
 * Move shapes forward one layer
 * @param {Array} shapes - Array of shapes
 * @param {Array} selectedIds - IDs to move
 * @returns {Array} New shapes array with reordered shapes
 */
export function bringForward(shapes, selectedIds) {
  const newShapes = [...shapes];
  // Move each selected shape up by one position if not already at top
  for (let i = newShapes.length - 2; i >= 0; i--) {
    if (selectedIds.includes(newShapes[i].id)) {
      // Swap with next shape if next shape is not also selected
      if (!selectedIds.includes(newShapes[i + 1].id)) {
        [newShapes[i], newShapes[i + 1]] = [newShapes[i + 1], newShapes[i]];
      }
    }
  }
  return newShapes;
}

/**
 * Move shapes backward one layer
 * @param {Array} shapes - Array of shapes
 * @param {Array} selectedIds - IDs to move
 * @returns {Array} New shapes array with reordered shapes
 */
export function sendBackward(shapes, selectedIds) {
  const newShapes = [...shapes];
  // Move each selected shape down by one position if not already at bottom
  for (let i = 1; i < newShapes.length; i++) {
    if (selectedIds.includes(newShapes[i].id)) {
      // Swap with previous shape if previous shape is not also selected
      if (!selectedIds.includes(newShapes[i - 1].id)) {
        [newShapes[i], newShapes[i - 1]] = [newShapes[i - 1], newShapes[i]];
      }
    }
  }
  return newShapes;
}

/**
 * Move shapes by delta
 * @param {Array} shapes - Array of shapes
 * @param {Array} selectedIds - IDs to move
 * @param {number} dx - Delta X in pixels
 * @param {number} dy - Delta Y in pixels
 * @returns {Array} New shapes array with moved shapes
 */
export function moveShapes(shapes, selectedIds, dx, dy) {
  return shapes.map((shape) => {
    if (selectedIds.includes(shape.id)) {
      return {
        ...shape,
        x: shape.x + dx,
        y: shape.y + dy,
      };
    }
    return shape;
  });
}
