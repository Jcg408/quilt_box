import {
  generateInstanceId,
  normalizeBlockPlacement,
  getBlockSize,
} from "./quiltEditorUtils.js";
import { QUILT_BOARD_PASTE_OFFSET, PASTE_OFFSET } from "./constants.js";

export function copyBlockPlacement(blockPlacement) {
  if (!blockPlacement) return null;
  return {
    ...blockPlacement,
    instanceId: undefined,
  };
}

export function pasteBlockPlacement(
  layoutMatrix,
  copiedBlockPlacement,
  rows,
  columns,
  blockDesigns,
  row,
  col,
  offset = QUILT_BOARD_PASTE_OFFSET,
) {
  if (!copiedBlockPlacement) return null;

  const { width: derivedWidth } = getBlockSize(
    copiedBlockPlacement,
    blockDesigns,
  );
  const colOffset = Math.max(
    offset,
    copiedBlockPlacement.width ?? derivedWidth ?? 1,
  );

  const baseRow =
    row !== undefined && row !== null
      ? row
      : Math.min(rows - 1, copiedBlockPlacement.row ?? 0);
  const baseCol =
    col !== undefined && col !== null
      ? col
      : Math.min(columns - 1, (copiedBlockPlacement.col ?? 0) + colOffset);

  const targetRow = Math.min(rows - 1, Math.max(0, baseRow));
  const targetCol = Math.min(columns - 1, Math.max(0, baseCol));

  const instanceId = generateInstanceId();
  const placement = normalizeBlockPlacement(
    {
      ...copiedBlockPlacement,
      row: targetRow,
      col: targetCol,
    },
    rows,
    columns,
    blockDesigns,
  );

  const newBlock = {
    ...copiedBlockPlacement,
    ...placement,
    instanceId,
  };

  return {
    layoutMatrix: {
      ...layoutMatrix,
      blocks: [...(layoutMatrix.blocks || []), newBlock],
    },
    instanceId,
  };
}

export function copyShapes(shapes, selectedIds) {
  return shapes.filter((shape) => selectedIds.includes(shape.id));
}

export function pasteShapes(shapes, copiedShapes, offset = PASTE_OFFSET) {
  const now = Date.now();
  const newShapes = copiedShapes.map((copiedShape, index) => ({
    ...copiedShape,
    id: now + index,
    x: copiedShape.x + offset,
    y: copiedShape.y + offset,
  }));
  return {
    shapes: [...shapes, ...newShapes],
    newIds: newShapes.map((s) => s.id),
  };
}
