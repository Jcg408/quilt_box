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
  // Magic number for bezier curve to approximate a circle (4/3 * tan(π/8))
  const r = radius;
  const c = r * 0.5522847498;

  // Apply scale to all coordinates
  const rx = r * scaleX;
  const cx = c * scaleX;
  const ry = r * scaleY;
  const cy = c * scaleY;

  return `
    M ${rx} 0
    C ${rx} ${cy}, ${cx} ${ry}, 0 ${ry}
    C ${-cx} ${ry}, ${-rx} ${cy}, ${-rx} 0
    C ${-rx} ${-cy}, ${-cx} ${-ry}, 0 ${-ry}
    C ${cx} ${-ry}, ${rx} ${-cy}, ${rx} 0
    Z
  `
    .trim()
    .replace(/\s+/g, " ");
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
  const points = [];
  for (let i = 0; i < sides; i++) {
    const angle = (i * 2 * Math.PI) / sides - Math.PI / 2;
    const x = radius * Math.cos(angle) * scaleX;
    const y = radius * Math.sin(angle) * scaleY;
    points.push(`${x} ${y}`);
  }

  return `M ${points[0]} L ${points.slice(1).join(" L ")} Z`;
}

/**
 * Convert a wedge (half-circle, quarter-circle) to SVG path data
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

  // Large arc flag: 1 if angle > 180, else 0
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

/**
 * Convert a shape object to SVG path data
 * @param {object} shape - Shape object to convert
 * @returns {string|null} SVG path data, or null if conversion not supported
 */
export function convertShapeToPath(shape) {
  const { type, scaleX = 1, scaleY = 1 } = shape;

  let pathData = null;

  switch (type) {
    case "circle":
      pathData = circleToPath(shape.radius);
      break;

    case "square":
    case "rectangle":
      pathData = rectangleToPath(shape.width, shape.height);
      break;

    case "triangle":
    case "pentagon":
    case "hexagon":
    case "octagon":
      pathData = polygonToPath(shape.radius, shape.sides);
      break;

    case "half-circle":
    case "quarter-circle":
      pathData = wedgeToPath(shape.radius, shape.angle);
      break;

    case "parallelogram":
      pathData = parallelogramToPath(shape.width, shape.height, shape.skewX);
      break;

    default:
      console.warn(`Cannot convert shape type "${type}" to path`);
      return null;
  }

  return pathData;
}

/**
 * Create a new path shape from an existing shape
 * @param {object} shape - Original shape to convert
 * @returns {object|null} New path shape object, or null if conversion failed
 */
export function createPathFromShape(shape) {
  const pathData = convertShapeToPath(shape);

  if (!pathData) {
    return null;
  }

  return {
    id: Date.now(), // New ID for the path
    type: "path",
    x: shape.x,
    y: shape.y,
    data: pathData, // SVG path data
    fill: shape.fill,
    stroke: shape.stroke,
    strokeWidth: shape.strokeWidth,
    rotation: shape.rotation,
    scaleX: shape.scaleX,
    scaleY: shape.scaleY,
    locked: shape.locked || false,
    aspectRatioLocked: shape.aspectRatioLocked || true,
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
  // Regex to match SVG path commands: M, L, C, Q, A, Z, etc.
  const commandRegex = /([MLHVCSQTAZ])([^MLHVCSQTAZ]*)/gi;
  let match;

  while ((match = commandRegex.exec(pathData)) !== null) {
    const type = match[1].toUpperCase();
    const args = match[2]
      .trim()
      .split(/[\s,]+/)
      .filter((val) => val !== "")
      .map(parseFloat);

    commands.push({ type, args });
  }

  return commands;
}

/**
 * Convert path commands back to SVG path data string
 * @param {Array} commands - Array of path command objects
 * @returns {string} SVG path data
 */
export function commandsToPathData(commands) {
  return commands
    .map((cmd) => {
      if (cmd.type === "Z") {
        return "Z";
      }
      return `${cmd.type} ${cmd.args.join(" ")}`;
    })
    .join(" ");
}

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
    switch (cmd.type) {
      case "M": // Move to
        currentX = cmd.args[0];
        currentY = cmd.args[1];
        startX = currentX;
        startY = currentY;
        anchors.push({
          id: `anchor-${index}`,
          type: "M",
          x: currentX,
          y: currentY,
          commandIndex: index,
        });
        break;

      case "L": // Line to
        currentX = cmd.args[0];
        currentY = cmd.args[1];
        anchors.push({
          id: `anchor-${index}`,
          type: "L",
          x: currentX,
          y: currentY,
          commandIndex: index,
        });
        break;

      case "C": // Cubic bezier curve
        // Control point 1
        anchors.push({
          id: `control1-${index}`,
          type: "C1",
          x: cmd.args[0],
          y: cmd.args[1],
          commandIndex: index,
          isControl: true,
        });
        // Control point 2
        anchors.push({
          id: `control2-${index}`,
          type: "C2",
          x: cmd.args[2],
          y: cmd.args[3],
          commandIndex: index,
          isControl: true,
        });
        // End point
        currentX = cmd.args[4];
        currentY = cmd.args[5];
        anchors.push({
          id: `anchor-${index}`,
          type: "C",
          x: currentX,
          y: currentY,
          commandIndex: index,
          hasControls: true,
        });
        break;

      case "Z": // Close path
        // Z returns to start point, no new anchor needed
        currentX = startX;
        currentY = startY;
        break;

      default:
        console.warn(`Path command ${cmd.type} not yet supported for editing`);
    }
  });

  return anchors;
}

/**
 * Update path commands with modified anchor positions
 * @param {Array} commands - Original path commands
 * @param {Array} anchors - Modified anchor points
 * @returns {Array} Updated path commands
 */
export function updateCommandsFromAnchors(commands, anchors) {
  const newCommands = [...commands];

  anchors.forEach((anchor) => {
    const cmdIndex = anchor.commandIndex;
    if (cmdIndex === undefined || !newCommands[cmdIndex]) return;

    const cmd = newCommands[cmdIndex];

    switch (anchor.type) {
      case "M":
        cmd.args[0] = anchor.x;
        cmd.args[1] = anchor.y;
        break;

      case "L":
        cmd.args[0] = anchor.x;
        cmd.args[1] = anchor.y;
        break;

      case "C":
        // End point of curve
        cmd.args[4] = anchor.x;
        cmd.args[5] = anchor.y;
        break;

      case "C1":
        // First control point
        cmd.args[0] = anchor.x;
        cmd.args[1] = anchor.y;
        break;

      case "C2":
        // Second control point
        cmd.args[2] = anchor.x;
        cmd.args[3] = anchor.y;
        break;
    }
  });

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

  // Find the anchor to delete
  const anchorToDelete = anchors.find((a) => a.id === anchorId);
  if (!anchorToDelete) {
    console.warn("Anchor not found:", anchorId);
    return null;
  }

  // Cannot delete control points directly
  if (anchorToDelete.isControl) {
    console.warn("Cannot delete bezier control points");
    return null;
  }

  // Cannot delete the first M (move) command
  if (anchorToDelete.type === "M" && anchorToDelete.commandIndex === 0) {
    console.warn("Cannot delete the first anchor point");
    return null;
  }

  // Count main (non-control) anchors
  const mainAnchors = anchors.filter((a) => !a.isControl);
  if (mainAnchors.length <= 2) {
    console.warn("Cannot delete - path must have at least 2 anchor points");
    return null;
  }

  // Remove the command at the anchor's index
  const newCommands = commands.filter(
    (cmd, index) => index !== anchorToDelete.commandIndex,
  );

  return newCommands;
}
