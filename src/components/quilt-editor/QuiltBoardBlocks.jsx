import { Group, Rect, Image as KonvaImage } from "react-konva";

export default function QuiltBoardBlocks({
  blocks,
  boardX,
  boardY,
  boardWidth,
  boardHeight,
  renderedCellPixelSize,
  blockThumbnails,
  imageCache,
  selectedBlockInstanceId,
  selectedBlockInstanceIds = [],
  onBlockClick,
  onBlockMove,
}) {
  return (
    <>
      {blocks.map((block, index) => {
        const width = block.width * renderedCellPixelSize;
        const height = block.height * renderedCellPixelSize;
        const x = boardX + block.col * renderedCellPixelSize + width / 2;
        const y = boardY + block.row * renderedCellPixelSize + height / 2;
        const thumbnail = blockThumbnails[block.block_design_id];
        const image = thumbnail?.url ? imageCache[thumbnail.url] : null;
        const key = `block-${index}-${block.block_design_id}-${block.instanceId}`;
        const isSelected = selectedBlockInstanceIds.some(
          (selectedId) => String(selectedId) === String(block.instanceId),
        );
        const dragBoundFunc = (pos) => {
          const halfWidth = width / 2;
          const halfHeight = height / 2;

          const minX = boardX + halfWidth;
          const maxX = boardX + boardWidth - halfWidth;
          const minY = boardY + halfHeight;
          const maxY = boardY + boardHeight - halfHeight;

          return {
            x: Math.min(Math.max(pos.x, minX), maxX),
            y: Math.min(Math.max(pos.y, minY), maxY),
          };
        };

        const handleDragEnd = (event) => {
          const centerX = event.target.x();
          const centerY = event.target.y();

          const relativeX = centerX - boardX - width / 2;
          const relativeY = centerY - boardY - height / 2;

          const nextCol = Math.round(relativeX / renderedCellPixelSize);
          const nextRow = Math.round(relativeY / renderedCellPixelSize);

          onBlockMove?.(block.instanceId, nextRow, nextCol);
        };

        return (
          <Group
            key={key}
            x={x}
            y={y}
            rotation={Number(block.rotation ?? 0)}
            offsetX={width / 2}
            offsetY={height / 2}
            draggable
            dragBoundFunc={dragBoundFunc}
            onClick={(event) => {
              event.cancelBubble = true;
              onBlockClick?.(
                block.instanceId,
                event.evt.shiftKey || event.evt.metaKey || event.evt.ctrlKey,
              );
            }}
            onDragStart={() => onBlockClick?.(block.instanceId)}
            onDragEnd={handleDragEnd}
          >
            {!image ? (
              <Rect
                x={0}
                y={0}
                width={width}
                height={height}
                fill="rgba(15, 23, 42, 0.1)"
                stroke="#0c4d70"
                strokeWidth={2}
              />
            ) : (
              <KonvaImage x={0} y={0} width={width} height={height} image={image || undefined} />
            )}
            {isSelected && (
              <Rect
                x={0}
                y={0}
                width={width}
                height={height}
                stroke="#0c4d70"
                strokeWidth={3}
                dash={[8, 6]}
                listening={false}
              />
            )}
          </Group>
        );
      })}
    </>
  );
}
