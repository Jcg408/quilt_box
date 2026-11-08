import { RIGHT_TRIANGLE_PATH_DATA } from "./constants.js";

/**
 * Path Helpers - Utilities for converting shapes to paths and path manipulation
 *
 * NOTE: Component refactoring check needed periodically (target: 200-250 lines max)
 */

/**
 * Convert a circle to SVG path data using cubic bezier curves
 * Circle is centered at (0, 0)
 * @param {number} radius - Circle radius
 * @param {number} scaleX - Horizontal scale to bake into path
 * @param {number} scaleY - Vertical scale to bake into path
 * @returns {string} SVG path data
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
 * @param {number} width - Rectangle width
 * @param {number} height - Rectangle height
 * @param {number} scaleX - Horizontal scale to bake into path
 * @param {number} scaleY - Vertical scale to bake into path
 * @returns {string} SVG path data
 */
function rectangleToPath(width, height, scaleX = 1, scaleY = 1) {
  const w = width * scaleX;
  const h = height * scaleY;
  return `M 0 0 L ${w} 0 L ${w} ${h} L 0 ${h} Z`;
}

/**
 * Convert a regular polygon to SVG path data
 * Polygon is centered at (0, 0)
 * @param {number} radius - Polygon radius
 * @param {number} sides - Number of sides
 * @param {number} scaleX - Horizontal scale to bake into path
 * @param {number} scaleY - Vertical scale to bake into path
 * @returns {string} SVG path data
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
 * @param {number} radius - Wedge radius
 * @param {number} angle - Wedge angle in degrees
 * @param {number} scaleX - Horizontal scale to bake into path
 * @param {number} scaleY - Vertical scale to bake into path
 * @returns {string} SVG path data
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
 * @param {number} width - Parallelogram width
 * @param {number} height - Parallelogram height
 * @param {number} skewX - Skew angle in radians
 * @param {number} scaleX - Horizontal scale to bake into path
 * @param {number} scaleY - Vertical scale to bake into path
 * @returns {string} SVG path data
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

  // Store the original shape info so we can restore it if user clears the path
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

/**
 * Parse SVG path data to extract anchor points and control points
 * @param {string} pathData - SVG path data
 * @returns {Array} Array of path command objects with points
 */
export function parsePathData(pathData) {
  if (!pathData) return [];

  const commands = [];
  const commandRegex = /([MLHVCSQTAZ])([^MLHVCSQTAZ]*)/gi;
  let match;

  while ((match = commandRegex.exec(pathData)) !== null) {
    const type = match[1].toUpperCase();
    const args = match[2]
      .trim()
      .split(/[\s,]+/)
      .filter(Boolean)
      .map(parseFloat);

    commands.push({ type, args });
  }

  return commands;
}

export function isValidPathData(pathData) {
  if (typeof pathData !== "string" || !pathData.trim()) return false;

  const commands = parsePathData(pathData);
  if (!commands.length) return false;

  const validCommands = new Set(["M", "L", "H", "V", "C", "S", "Q", "T", "A", "Z"]);

  return commands.every(
    ({ type, args }) =>
      validCommands.has(type) &&
      Array.isArray(args) &&
      args.every((arg) => typeof arg === "number" && !Number.isNaN(arg)),
  );
}

/**
 * Convert path commands back to SVG path data string
 * @param {Array} commands - Array of path command objects
 * @returns {string} SVG path data
 */
export function commandsToPathData(commands) {
  return commands
    .map((cmd) => (cmd.type === "Z" ? "Z" : `${cmd.type} ${cmd.args.join(" ")}`))
    .join(" ");
}

export function scalePoints(points = [], scaleX = 1, scaleY = 1) {
  if (!Array.isArray(points)) return points;
  return points.map((value, index) => (index % 2 === 0 ? value * scaleX : value * scaleY));
}

export function scalePathData(pathData, scaleX = 1, scaleY = 1) {
  if (typeof pathData !== "string") return pathData;

  const commands = parsePathData(pathData);
  const scaledCommands = commands.map((cmd) => {
    if (!Array.isArray(cmd.args) || cmd.args.length === 0) {
      return cmd;
    }

    if (cmd.type === "H") {
      return {
        ...cmd,
        args: cmd.args.map((x) => x * scaleX),
      };
    }

    if (cmd.type === "V") {
      return {
        ...cmd,
        args: cmd.args.map((y) => y * scaleY),
      };
    }

    if (cmd.type === "A") {
      const args = [...cmd.args];
      if (args.length >= 7) {
        args[0] *= scaleX;
        args[1] *= scaleY;
        args[5] *= scaleX;
        args[6] *= scaleY;
      }
      return { ...cmd, args };
    }

    return {
      ...cmd,
      args: cmd.args.map((value, index) => (index % 2 === 0 ? value * scaleX : value * scaleY)),
    };
  });

  return commandsToPathData(scaledCommands);
}

const anchorHandlers = {
  M(cmd, index, anchors) {
    const [x, y] = cmd.args;
    anchors.push({
      id: `anchor-${index}`,
      type: "M",
      x,
      y,
      commandIndex: index,
    });
    return { x, y };
  },
  L(cmd, index, anchors) {
    const [x, y] = cmd.args;
    anchors.push({
      id: `anchor-${index}`,
      type: "L",
      x,
      y,
      commandIndex: index,
    });
    return { x, y };
  },
  C(cmd, index, anchors) {
    anchors.push(
      {
        id: `control1-${index}`,
        type: "C1",
        x: cmd.args[0],
        y: cmd.args[1],
        commandIndex: index,
        isControl: true,
      },
      {
        id: `control2-${index}`,
        type: "C2",
        x: cmd.args[2],
        y: cmd.args[3],
        commandIndex: index,
        isControl: true,
      },
    );

    const [x, y] = [cmd.args[4], cmd.args[5]];
    anchors.push({
      id: `anchor-${index}`,
      type: "C",
      x,
      y,
      commandIndex: index,
      hasControls: true,
    });
    return { x, y };
  },
  Z() {
    return null;
  },
};

/**
 * Extract anchor points from path commands for editing
 * @param {Array} commands - Parsed path commands
 * @returns {Array} Array of anchor point objects with positions
 */
export function extractAnchorPoints(commands) {
  const anchors = [];
  let currentX = 0;
  let currentY = 0;
  let startX = 0;
  let startY = 0;

  commands.forEach((cmd, index) => {
    const handler = anchorHandlers[cmd.type];
    if (!handler) {
      console.warn(`Path command ${cmd.type} not yet supported for editing`);
      return;
    }

    const result = handler(cmd, index, anchors);
    if (result) {
      currentX = result.x;
      currentY = result.y;
      if (cmd.type === "M") {
        startX = currentX;
        startY = currentY;
      }
    } else if (cmd.type === "Z") {
      currentX = startX;
      currentY = startY;
    }
  });

  return anchors;
}

const commandSetters = {
  M(cmd, anchor) {
    cmd.args[0] = anchor.x;
    cmd.args[1] = anchor.y;
  },
  L(cmd, anchor) {
    cmd.args[0] = anchor.x;
    cmd.args[1] = anchor.y;
  },
  C(cmd, anchor) {
    cmd.args[4] = anchor.x;
    cmd.args[5] = anchor.y;
  },
  C1(cmd, anchor) {
    cmd.args[0] = anchor.x;
    cmd.args[1] = anchor.y;
  },
  C2(cmd, anchor) {
    cmd.args[2] = anchor.x;
    cmd.args[3] = anchor.y;
  },
};

/**
 * Update path commands with modified anchor positions
 * @param {Array} commands - Original path commands
 * @param {Array} anchors - Modified anchor points
 * @returns {Array} Updated path commands
 */
export function updateCommandsFromAnchors(commands, anchors) {
  const newCommands = [...commands];

  anchors.forEach((anchor) => {
    const cmd = newCommands[anchor.commandIndex];
    const setter = commandSetters[anchor.type];
    if (cmd && setter) setter(cmd, anchor);
  });

  return newCommands;
}

/**
 * Add an anchor point to a path command sequence
 * @param {Array} commands - Path commands
 * @param {string} anchorId - Anchor id to insert after
 * @param {number} x - New anchor x coordinate
 * @param {number} y - New anchor y coordinate
 * @returns {Array|null} Updated commands or null if insertion not allowed
 */
function closestPointOnSegment(ax, ay, bx, by, x, y) {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared === 0) {
    return { x: ax, y: ay, distance: Math.hypot(x - ax, y - ay), t: 0 };
  }

  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / lengthSquared));
  const px = ax + dx * t;
  const py = ay + dy * t;
  return { x: px, y: py, distance: Math.hypot(x - px, y - py), t };
}

export function addAnchorPoint(commands, anchorId, x, y) {
  const anchors = extractAnchorPoints(commands);
  const anchor = anchors.find((candidate) => candidate.id === anchorId);
  if (!anchor || anchor.isControl) return null;

  const nextIndex = anchor.commandIndex + 1;
  const newCommands = [...commands];
  newCommands.splice(nextIndex, 0, { type: "L", args: [x, y] });

  return newCommands;
}

export function addAnchorPointAtPosition(commands, x, y) {
  const anchors = extractAnchorPoints(commands).filter((anchor) => !anchor.isControl);
  if (anchors.length < 2) return null;

  const segments = [];
  for (let i = 0; i < anchors.length - 1; i += 1) {
    const start = anchors[i];
    const end = anchors[i + 1];
    const point = closestPointOnSegment(start.x, start.y, end.x, end.y, x, y);
    segments.push({ insertIndex: end.commandIndex, distance: point.distance });
  }

  const zIndex = commands.findIndex((cmd) => cmd.type === "Z");
  if (zIndex !== -1) {
    const start = anchors[anchors.length - 1];
    const end = anchors[0];
    const point = closestPointOnSegment(start.x, start.y, end.x, end.y, x, y);
    segments.push({ insertIndex: zIndex, distance: point.distance });
  }

  if (!segments.length) return null;

  const bestSegment = segments.reduce((best, segment) =>
    best.distance <= segment.distance ? best : segment,
  );

  const newCommands = [...commands];
  newCommands.splice(bestSegment.insertIndex, 0, { type: "L", args: [x, y] });
  return newCommands;
}

/**
 * Delete an anchor point from path commands
 * @param {Array} commands - Path commands
 * @param {string} anchorId - ID of anchor to delete
 * @returns {Array|null} Updated commands or null if deletion not allowed
 */
export function deleteAnchorPoint(commands, anchorId) {
  const anchors = extractAnchorPoints(commands);
  const anchorToDelete = anchors.find((anchor) => anchor.id === anchorId);
  if (!anchorToDelete || anchorToDelete.isControl) return null;
  if (anchorToDelete.type === "M" && anchorToDelete.commandIndex === 0) return null;

  const mainAnchors = anchors.filter((anchor) => !anchor.isControl);
  if (mainAnchors.length <= 2) return null;

  return commands.filter((_, index) => index !== anchorToDelete.commandIndex);
}
