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
        const thumbnail = blockThumbnails[block.blockDesignId];
        const image = thumbnail?.url ? imageCache[thumbnail.url] : null;
        const key = `block-${index}-${block.blockDesignId}-${block.instanceId}`;
        const isSelected = selectedBlockInstanceIds.some(
          (selectedId) => String(selectedId) === String(block.instanceId),
        );

        const dragBoundFunc = (pos) => {
          const rotation = ((Number(block.rotation ?? 0) % 360) + 360) % 360;
          const radians = (rotation * Math.PI) / 180;

          const unrotatedHalfWidth = width / 2;
          const unrotatedHalfHeight = height / 2;

          const rotatedHalfWidth =
            Math.abs(Math.cos(radians)) * unrotatedHalfWidth +
            Math.abs(Math.sin(radians)) * unrotatedHalfHeight;

          const rotatedHalfHeight =
            Math.abs(Math.sin(radians)) * unrotatedHalfWidth +
            Math.abs(Math.cos(radians)) * unrotatedHalfHeight;

          const minX = boardX + rotatedHalfWidth;
          const maxX = boardX + boardWidth - rotatedHalfWidth;
          const minY = boardY + rotatedHalfHeight;
          const maxY = boardY + boardHeight - rotatedHalfHeight;

          return {
            x: Math.min(Math.max(pos.x, minX), maxX),
            y: Math.min(Math.max(pos.y, minY), maxY),
          };
        };

        const handleDragEnd = (event) => {
          const centerX = event.target.x();
          const centerY = event.target.y();

          const topLeftX = centerX - boardX - width / 2;
          const topLeftY = centerY - boardY - height / 2;

          const nextCol = Math.round(topLeftX / renderedCellPixelSize);
          const nextRow = Math.round(topLeftY / renderedCellPixelSize);

          onBlockMove?.(block.instanceId, nextRow, nextCol);
        };
        
        return (
          <Group
            key={key}
            x={x}
            y={y}
            rotation={Number(block.rotation ?? 0)}
            scaleX={block.flipHorizontal ? -1 : 1}
            scaleY={block.flipVertical ? -1 : 1}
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
                strokeWidth={2}
                dash={[10, 4]}
                listening={false}
              />
            )}
          </Group>
        );
      })}
    </>
  );
}
