import { RIGHT_TRIANGLE_PATH_DATA } from "./constants.js";

/**
 * Convert a circle to SVG path data using cubic bezier curves
 * Circle is centered at (0, 0)
 */
function circleToPath(radius, scaleX = 1, scaleY = 1) {
  const r = radius;
  const c = r * 0.5522847498;
  const rx = r * scaleX;
  const cx = c * scaleX;
  const ry = r * scaleY;
  const cy = c * scaleY;

  return `M ${rx} 0 C ${rx} ${cy}, ${cx} ${ry}, 0 ${ry} C ${-cx} ${ry}, ${-rx} ${cy}, ${-rx} 0 C ${-rx} ${-cy}, ${-cx} ${-ry}, 0 ${-ry} C ${cx} ${-ry}, ${rx} ${-cy}, ${rx} 0 Z`;
}

/**
 * Convert a rectangle to SVG path data
 * Rectangle origin at top-left (0, 0)
 */
function rectangleToPath(width, height, scaleX = 1, scaleY = 1) {
  const w = width * scaleX;
  const h = height * scaleY;
  return `M 0 0 L ${w} 0 L ${w} ${h} L 0 ${h} Z`;
}

/**
 * Convert a regular polygon to SVG path data
 * Polygon is centered at (0, 0)
 */
function polygonToPath(radius, sides, scaleX = 1, scaleY = 1) {
  const points = Array.from({ length: sides }, (_, i) => {
    const angle = (i * 2 * Math.PI) / sides - Math.PI / 2;
    return `${radius * Math.cos(angle) * scaleX} ${radius * Math.sin(angle) * scaleY}`;
  });

  return `M ${points[0]} L ${points.slice(1).join(" L ")} Z`;
}

/**
 * Convert a wedge (quarter-circle) to SVG path data
 * Wedge tip is at (0, 0)
 */
function wedgeToPath(radius, angle, scaleX = 1, scaleY = 1) {
  const angleRad = (angle * Math.PI) / 180;
  const endX = radius * Math.cos(angleRad) * scaleX;
  const endY = radius * Math.sin(angleRad) * scaleY;
  const rx = radius * scaleX;
  const ry = radius * scaleY;
  const startX = radius * scaleX;
  const largeArcFlag = angle > 180 ? 1 : 0;

  return `M 0 0 L ${startX} 0 A ${rx} ${ry} 0 ${largeArcFlag} 1 ${endX} ${endY} Z`;
}

/**
 * Convert a parallelogram to SVG path data
 * Parallelogram origin at top-left
 */
function parallelogramToPath(width, height, skewX, scaleX = 1, scaleY = 1) {
  const offset = height * Math.tan(skewX) * scaleX;
  const w = width * scaleX;
  const h = height * scaleY;
  return `M ${offset} 0 L ${w + offset} 0 L ${w} ${h} L 0 ${h} Z`;
}

function lineToPath(points = []) {
  if (points.length < 4) return null;
  const [x1, y1, x2, y2] = points;
  return `M ${x1} ${y1} L ${x2} ${y2}`;
}

const shapeConverters = {
  circle: ({ radius }) => circleToPath(radius),
  square: ({ width, height }) => rectangleToPath(width, height),
  rectangle: ({ width, height }) => rectangleToPath(width, height),
  triangle: ({ radius, sides }) => polygonToPath(radius, sides),
  pentagon: ({ radius, sides }) => polygonToPath(radius, sides),
  hexagon: ({ radius, sides }) => polygonToPath(radius, sides),
  "quarter-circle": ({ radius, angle }) => wedgeToPath(radius, angle),
  "right-triangle": () => RIGHT_TRIANGLE_PATH_DATA,
  parallelogram: ({ width, height, skewX }) => parallelogramToPath(width, height, skewX),
  diamond: ({ width, height }) => {
    const w = width || 100;
    const h = height || 120;
    return `M 0 ${-h / 2} L ${w / 2} 0 L 0 ${h / 2} L ${-w / 2} 0 Z`;
  },
  line: ({ points }) => lineToPath(points),
};

/**
 * Convert a shape object to SVG path data
 * @param {object} shape - Shape object to convert
 * @returns {string|null} SVG path data, or null if conversion not supported
 */
export function convertShapeToPath(shape) {
  const converter = shapeConverters[shape.type];
  if (!converter) {
    console.warn(`Cannot convert shape type "${shape.type}" to path`);
    return null;
  }

  return converter(shape);
}

/**
 * Create a new path shape from an existing shape
 * Stores the original shape data so it can be restored later
 * @param {object} shape - Original shape to convert
 * @returns {object|null} New path shape object, or null if conversion failed
 */
export function createPathFromShape(shape) {
  const data = convertShapeToPath(shape);
  if (!data) return null;

  const originalShape = {
    type: shape.type,
    radius: shape.radius,
    width: shape.width,
    height: shape.height,
    angle: shape.angle,
    sides: shape.sides,
    skewX: shape.skewX,
    points: shape.points,
  };

  return {
    id: Date.now(),
    type: "path",
    x: shape.x,
    y: shape.y,
    data,
    originalShape,
    fillType: shape.fillType || "color",
    fill: shape.fill,
    stroke: shape.stroke,
    strokeWidth: shape.strokeWidth,
    rotation: shape.rotation,
    scaleX: shape.scaleX,
    scaleY: shape.scaleY,
    locked: shape.locked || false,
  };
}

/**
 * Restore a path shape back to its original shape type
 * @param {object} pathShape - Path shape with originalShape data
 * @returns {object|null} Restored shape object, or null if cannot restore
 */
export function restoreOriginalShape(pathShape) {
  if (!pathShape.originalShape) {
    console.warn("Cannot restore shape - no originalShape data found");
    return null;
  }

  return {
    id: pathShape.id,
    x: pathShape.x,
    y: pathShape.y,
    fillType: pathShape.fillType || "color",
    fill: pathShape.fill,
    stroke: pathShape.stroke,
    strokeWidth: pathShape.strokeWidth,
    rotation: pathShape.rotation,
    scaleX: pathShape.scaleX,
    scaleY: pathShape.scaleY,
    locked: pathShape.locked || false,
    ...pathShape.originalShape,
  };
}
