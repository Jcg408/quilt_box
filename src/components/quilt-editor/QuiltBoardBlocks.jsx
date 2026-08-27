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
        const x = boardX + block.col * renderedCellPixelSize;
        const y = boardY + block.row * renderedCellPixelSize;
        const width = block.width * renderedCellPixelSize;
        const height = block.height * renderedCellPixelSize;
        const thumbnail = blockThumbnails[block.block_design_id];
        const image = thumbnail?.url ? imageCache[thumbnail.url] : null;
        const key = `block-${index}-${block.block_design_id}-${block.instanceId}`;
        const isSelected = selectedBlockInstanceIds.some(
          (selectedId) => String(selectedId) === String(block.instanceId),
        );

        const dragBoundFunc = (pos) => {
          const minX = boardX;
          const maxX = boardX + boardWidth - width;
          const minY = boardY;
          const maxY = boardY + boardHeight - height;
          return {
            x: Math.min(Math.max(pos.x, minX), maxX),
            y: Math.min(Math.max(pos.y, minY), maxY),
          };
        };

        const handleDragEnd = (event) => {
          const droppedX = event.target.x();
          const droppedY = event.target.y();
          const newCol = Math.round(
            (droppedX - boardX) / renderedCellPixelSize,
          );
          const newRow = Math.round(
            (droppedY - boardY) / renderedCellPixelSize,
          );
          onBlockMove?.(block.instanceId, newRow, newCol);
        };

        return (
          <Group
            key={key}
            x={x}
            y={y}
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
              <KonvaImage
                x={0}
                y={0}
                width={width}
                height={height}
                image={image || undefined}
              />
            )}
            {isSelected && (
              <Rect
                x={0}
                y={0}
                width={width}
                height={height}
                stroke="#0c4d70"
                strokeWidth={3}
                dash={[8,6]}
                listening={false}
              />
            )}
          </Group>
        );
      })}
    </>
  );
}
