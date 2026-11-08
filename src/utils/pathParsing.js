/**
 * Parse SVG path data to extract commands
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

/**
 * Validate SVG path data
 * @param {string} pathData - SVG path data to validate
 * @returns {boolean} True if valid path data
 */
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

/**
 * Scale an array of points
 * @param {Array} points - Array of numeric coordinates
 * @param {number} scaleX - Horizontal scale factor
 * @param {number} scaleY - Vertical scale factor
 * @returns {Array} Scaled points array
 */
export function scalePoints(points = [], scaleX = 1, scaleY = 1) {
  if (!Array.isArray(points)) return points;
  return points.map((value, index) => (index % 2 === 0 ? value * scaleX : value * scaleY));
}

/**
 * Scale SVG path data
 * @param {string} pathData - SVG path data to scale
 * @param {number} scaleX - Horizontal scale factor
 * @param {number} scaleY - Vertical scale factor
 * @returns {string} Scaled path data
 */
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
