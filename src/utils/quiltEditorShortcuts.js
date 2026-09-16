export function getAllQuiltBlockInstanceIds(blocks = []) {
  return blocks.map((placement) => placement.instanceId).filter(Boolean);
}

export function moveSelectedQuiltBlockPlacements({
  blocks = [],
  selectedIds = [],
  moveBlockPlacement,
  dx = 0,
  dy = 0,
}) {
  if (!moveBlockPlacement || !selectedIds.length) {
    return [];
  }

  const moved = [];

  blocks.forEach((placement) => {
    if (!selectedIds.includes(placement.instanceId)) {
      return;
    }

    const nextRow = (Number(placement.row) ?? 0) + dy;
    const nextCol = (Number(placement.col) ?? 0) + dx;

    moved.push([placement.instanceId, nextRow, nextCol]);
    moveBlockPlacement(placement.instanceId, nextRow, nextCol);
  });

  return moved;
}
