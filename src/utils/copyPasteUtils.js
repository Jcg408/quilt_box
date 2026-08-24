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

export function copyBlockPlacements(blockPlacements) {
  if (!Array.isArray(blockPlacements) || blockPlacements.length === 0)
    return [];
  return blockPlacements.map((placement) => ({
    ...placement,
    instanceId: undefined,
  }));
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

  const { width: derivedWidth, height: derivedHeight } = getBlockSize(
    copiedBlockPlacement,
    blockDesigns,
  );
  const width = copiedBlockPlacement.width ?? derivedWidth ?? 1;
  const height = copiedBlockPlacement.height ?? derivedHeight ?? 1;
  const colOffset = Math.max(offset, width);

  const baseRow =
    row !== undefined && row !== null
      ? row
      : Math.min(rows - height, Math.max(0, copiedBlockPlacement.row ?? 0));
  const baseCol =
    col !== undefined && col !== null
      ? col
      : Math.min(
          Math.max(0, columns - width),
          Math.max(0, (copiedBlockPlacement.col ?? 0) + colOffset),
        );

  const targetRow = Math.min(rows - height, Math.max(0, baseRow));
  const targetCol = Math.min(columns - width, Math.max(0, baseCol));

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

export function pasteBlockPlacements(
  layoutMatrix,
  copiedBlockPlacements,
  rows,
  columns,
  blockDesigns,
  row,
  col,
  offset = QUILT_BOARD_PASTE_OFFSET,
) {
  if (
    !Array.isArray(copiedBlockPlacements) ||
    copiedBlockPlacements.length === 0
  )
    return null;

  const rowsList = copiedBlockPlacements.map((placement) => placement.row ?? 0);
  const colsList = copiedBlockPlacements.map((placement) => placement.col ?? 0);
  const widths = copiedBlockPlacements.map((placement) => placement.width ?? 1);
  const heights = copiedBlockPlacements.map(
    (placement) => placement.height ?? 1,
  );

  const minRow = Math.min(...rowsList);
  const minCol = Math.min(...colsList);
  const maxRight = Math.max(
    ...colsList.map((col, index) => col + (widths[index] || 1)),
  );
  const maxBottom = Math.max(
    ...rowsList.map((row, index) => row + (heights[index] || 1)),
  );
  const groupWidth = Math.max(1, maxRight - minCol);
  const groupHeight = Math.max(1, maxBottom - minRow);

  const maxBaseRow = Math.max(0, rows - groupHeight);
  const maxBaseCol = Math.max(0, columns - groupWidth);

  const targetBaseRow =
    row !== undefined && row !== null
      ? Math.min(maxBaseRow, Math.max(0, row))
      : Math.min(maxBaseRow, Math.max(0, minRow));
  const targetBaseCol =
    col !== undefined && col !== null
      ? Math.min(maxBaseCol, Math.max(0, col))
      : Math.min(maxBaseCol, Math.max(0, minCol + Math.max(offset, 1)));

  const instanceIds = [];
  const newBlocks = copiedBlockPlacements.map((copiedPlacement) => {
    const relativeRow = (copiedPlacement.row ?? 0) - minRow;
    const relativeCol = (copiedPlacement.col ?? 0) - minCol;
    const targetRow = Math.min(
      rows - 1,
      Math.max(0, targetBaseRow + relativeRow),
    );
    const targetCol = Math.min(
      columns - 1,
      Math.max(0, targetBaseCol + relativeCol),
    );
    const instanceId = generateInstanceId();
    const placement = normalizeBlockPlacement(
      {
        ...copiedPlacement,
        row: targetRow,
        col: targetCol,
      },
      rows,
      columns,
      blockDesigns,
    );
    const newBlock = {
      ...copiedPlacement,
      ...placement,
      instanceId,
    };
    instanceIds.push(instanceId);
    return newBlock;
  });

  return {
    layoutMatrix: {
      ...layoutMatrix,
      blocks: [...(layoutMatrix.blocks || []), ...newBlocks],
    },
    instanceIds,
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
