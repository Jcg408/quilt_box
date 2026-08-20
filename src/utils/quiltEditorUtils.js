import { PIXELS_PER_INCH } from "../utils/constants.js";

export const parseJsonField = (value) => {
  if (value == null) return null;
  if (typeof value === "string") {
    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  }
  return typeof value === "object" ? value : null;
};

export const parsePositiveInteger = (value) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return null;
  return Math.max(1, Math.floor(number));
};

export const parseNonNegativeInteger = (value) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return null;
  return Math.max(0, Math.floor(number));
};

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export const toCellCount = (value) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return null;
  const positive = Math.max(1, Math.floor(number));
  if (positive % PIXELS_PER_INCH === 0) {
    return positive / PIXELS_PER_INCH;
  }
  return positive;
};

export const generateInstanceId = () => {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    try {
      return crypto.randomUUID();
    } catch {
      // ignore and fall back to timestamp-based ID
    }
  }

  return `block-${Date.now()}-${Math.floor(Math.random() * 1000000)}`;
};

export const getBlockSize = (block, blockDesigns) => {
  const blockSettings = parseJsonField(block.settings) || {};
  let width =
    toCellCount(block.width) ||
    toCellCount(blockSettings.width) ||
    toCellCount(blockSettings.canvasWidth) ||
    toCellCount(blockSettings.canvas_width);
  let height =
    toCellCount(block.height) ||
    toCellCount(blockSettings.height) ||
    toCellCount(blockSettings.canvasHeight) ||
    toCellCount(blockSettings.canvas_height);

  if ((!width || !height) && block.block_design_id) {
    const savedDesign = findBlockDesign(block.block_design_id, blockDesigns);
    if (savedDesign) {
      const savedSettings = parseJsonField(savedDesign.settings) || {};
      width =
        width ||
        toCellCount(savedDesign.width) ||
        toCellCount(savedSettings.width) ||
        toCellCount(savedSettings.canvasWidth) ||
        toCellCount(savedSettings.canvas_width);
      height =
        height ||
        toCellCount(savedDesign.height) ||
        toCellCount(savedSettings.height) ||
        toCellCount(savedSettings.canvasHeight) ||
        toCellCount(savedSettings.canvas_height);
    }
  }

  return {
    width: width || 4,
    height: height || 4,
  };
};

export const findBlockPlacement = (layoutMatrix, instanceId) => {
  if (!instanceId || !layoutMatrix?.blocks) return null;
  return (
    layoutMatrix.blocks.find(
      (placement) => String(placement.instanceId) === String(instanceId),
    ) || null
  );
};

export const findBlockDesign = (blockDesignId, blockDesigns) => {
  if (!blockDesignId || !Array.isArray(blockDesigns)) return null;
  return (
    blockDesigns.find((design) => {
      const id = design?.id ?? design?.block_design_id;
      return String(id) === String(blockDesignId);
    }) || null
  );
};

export const normalizeBlockPlacement = (
  block,
  rows,
  columns,
  blockDesigns,
) => {
  const row = parseNonNegativeInteger(block.row) ?? 0;
  const col = parseNonNegativeInteger(block.col) ?? 0;
  const { width, height } = getBlockSize(block, blockDesigns);

  const normalizedRow = clamp(row, 0, rows - 1);
  const normalizedCol = clamp(col, 0, columns - 1);
  const normalizedWidth = clamp(width, 1, columns - normalizedCol);
  const normalizedHeight = clamp(height, 1, rows - normalizedRow);

  return {
    row: normalizedRow,
    col: normalizedCol,
    width: normalizedWidth,
    height: normalizedHeight,
  };
};
