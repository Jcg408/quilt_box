/**
 * Dimension Label Utilities
 * Format and position dimension labels for template export
 */

/**
 * Format a dimension value as a human-readable string with inches symbol
 * @param {number} value - Value in inches
 * @returns {string} Formatted dimension (e.g., "2.50\"")
 */
export function formatDimension(value) {
  if (value === null || value === undefined) {
    return '';
  }
  return `${parseFloat(value).toFixed(2)}"`;
}

/**
 * Get label text for a shape based on its dimensions
 * @param {object} dimensions - Shape dimensions object {width, height, radius, sideLength, etc}
 * @param {string} shapeType - Shape type
 * @returns {array} Array of label strings
 */
export function getDimensionLabels(dimensions, shapeType) {
  if (!dimensions) return [];

  const labels = [];

  switch (shapeType) {
    case 'rectangle':
    case 'square':
    case 'diamond':
      if (dimensions.width) labels.push(`W: ${formatDimension(dimensions.width)}`);
      if (dimensions.height) labels.push(`H: ${formatDimension(dimensions.height)}`);
      break;

    case 'circle':
      if (dimensions.radius) labels.push(`R: ${formatDimension(dimensions.radius)}`);
      break;

    case 'quarter-circle':
      if (dimensions.radius) labels.push(`R: ${formatDimension(dimensions.radius)}`);
      break;

    case 'triangle':
    case 'pentagon':
    case 'hexagon':
      if (dimensions.sideLength) {
        labels.push(`Side: ${formatDimension(dimensions.sideLength)}`);
      } else if (dimensions.radius) {
        labels.push(`R: ${formatDimension(dimensions.radius)}`);
      }
      break;

    case 'line':
      // Lines don't typically need dimension labels
      break;

    default:
      // Fallback for other shapes
      if (dimensions.width) labels.push(`W: ${formatDimension(dimensions.width)}`);
      if (dimensions.height) labels.push(`H: ${formatDimension(dimensions.height)}`);
      if (dimensions.radius) labels.push(`R: ${formatDimension(dimensions.radius)}`);
      break;
  }

  return labels;
}

/**
 * Calculate position for a dimension label near a shape
 * @param {object} bounds - Shape bounds {minX, minY, maxX, maxY} in pixels
 * @param {string} position - 'top', 'right', 'bottom', 'left'
 * @param {number} offset - Distance from shape in pixels (default 15)
 * @returns {object} {x, y} position in pixels
 */
export function getLabelPosition(bounds, position = 'bottom', offset = 15) {
  if (!bounds) return { x: 0, y: 0 };

  const { minX, minY, maxX, maxY } = bounds;
  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;

  switch (position) {
    case 'top':
      return { x: centerX, y: minY - offset };
    case 'right':
      return { x: maxX + offset, y: centerY };
    case 'bottom':
      return { x: centerX, y: maxY + offset };
    case 'left':
      return { x: minX - offset, y: centerY };
    default:
      return { x: centerX, y: centerY };
  }
}

/**
 * Get text anchor for SVG text element based on position
 * @param {string} position - 'top', 'right', 'bottom', 'left'
 * @returns {string} SVG text-anchor value
 */
export function getTextAnchor(position) {
  switch (position) {
    case 'left':
      return 'end';
    case 'right':
      return 'start';
    default:
      return 'middle';
  }
}

/**
 * Get dominant baseline for SVG text element based on position
 * @param {string} position - 'top', 'right', 'bottom', 'left'
 * @returns {string} SVG dominant-baseline value
 */
export function getDominantBaseline(position) {
  switch (position) {
    case 'top':
      return 'baseline';
    case 'bottom':
      return 'text-top';
    default:
      return 'middle';
  }
}

/**
 * Get bounds of a template for label positioning
 * @param {object} seamAllowanceData - Seam allowance data with cuttingLine
 * @returns {object} {minX, minY, maxX, maxY} in pixels
 */
export function getTemplateBounds(seamAllowanceData) {
  if (!seamAllowanceData || !seamAllowanceData.cuttingLine) {
    return { minX: 0, minY: 0, maxX: 100, maxY: 100 };
  }

  const cutting = seamAllowanceData.cuttingLine;

  // Handle different cutting line formats
  if (cutting.minX !== undefined) {
    return {
      minX: cutting.minX,
      minY: cutting.minY,
      maxX: cutting.maxX,
      maxY: cutting.maxY,
    };
  }

  if (cutting.radius !== undefined && cutting.cx !== undefined) {
    const radius = cutting.radius;
    const cx = cutting.cx;
    const cy = cutting.cy;
    return {
      minX: cx - radius,
      minY: cy - radius,
      maxX: cx + radius,
      maxY: cy + radius,
    };
  }

  if (cutting.vertices && Array.isArray(cutting.vertices)) {
    const xs = cutting.vertices.map((v) => v.x);
    const ys = cutting.vertices.map((v) => v.y);
    return {
      minX: Math.min(...xs),
      minY: Math.min(...ys),
      maxX: Math.max(...xs),
      maxY: Math.max(...ys),
    };
  }

  return { minX: 0, minY: 0, maxX: 100, maxY: 100 };
}
