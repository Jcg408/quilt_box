import { parsePathData } from "./pathParsing.js";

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
 * Find closest point on a line segment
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

/**
 * Add an anchor point to a path command sequence
 * @param {Array} commands - Path commands
 * @param {string} anchorId - Anchor id to insert after
 * @param {number} x - New anchor x coordinate
 * @param {number} y - New anchor y coordinate
 * @returns {Array|null} Updated commands or null if insertion not allowed
 */
export function addAnchorPoint(commands, anchorId, x, y) {
  const anchors = extractAnchorPoints(commands);
  const anchor = anchors.find((candidate) => candidate.id === anchorId);
  if (!anchor || anchor.isControl) return null;

  const nextIndex = anchor.commandIndex + 1;
  const newCommands = [...commands];
  newCommands.splice(nextIndex, 0, { type: "L", args: [x, y] });

  return newCommands;
}

/**
 * Add an anchor point at the closest position on the path
 * @param {Array} commands - Path commands
 * @param {number} x - Click x coordinate
 * @param {number} y - Click y coordinate
 * @returns {Array|null} Updated commands or null if insertion not allowed
 */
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
