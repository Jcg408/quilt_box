import { Fragment, useEffect, useMemo, useState } from "react";
import {
  Stage,
  Layer,
  Rect,
  Image as KonvaImage,
  Line,
  Circle,
} from "react-konva";
import { useQuiltScale } from "../../hooks/useQuiltScale.js";

export default function QuiltBoard({
  layoutMatrix,
  rows,
  columns,
  cellSizeInches,
  bindingWidthInches,
  bindingFillType = "color",
  bindingFillValue = { color: "#000000" },
  backgroundFillType = "color",
  backgroundFillValue = { color: "#ffffff" },
  blockThumbnails = {},
  gridMode = "full",
  showCenterGuides = false,
  selectedBlockInstanceId,
  onCellClick,
  onBlockClick,
  onBlockMove,
  onBoardClick,
}) {
  const { stageWidth, stageHeight, renderedCellPixelSize, inchesToPixels } =
    useQuiltScale({
      rows,
      columns,
      cellSizeInches,
      bindingWidthInches,
    });

  const bindingPixelSize = bindingWidthInches * renderedCellPixelSize;
  const cells = useMemo(() => layoutMatrix.cells || [], [layoutMatrix]);
  const blocks = useMemo(() => layoutMatrix.blocks || [], [layoutMatrix]);

  const boardX = bindingPixelSize;
  const boardY = bindingPixelSize;
  const boardWidth = columns * renderedCellPixelSize;
  const boardHeight = rows * renderedCellPixelSize;

  const [imageCache, setImageCache] = useState({});

  useEffect(() => {
    const urls = new Set();

    cells.forEach((row) => {
      row.forEach((cell) => {
        if (cell?.fillType === "fabric" && cell.fillImageUrl) {
          urls.add(cell.fillImageUrl);
        }
      });
    });

    blocks.forEach((block) => {
      const thumbnail = blockThumbnails[block.block_design_id];
      if (thumbnail?.url) {
        urls.add(thumbnail.url);
      }
    });

    urls.forEach((url) => {
      if (imageCache[url]) return;
      const image = new window.Image();
      image.crossOrigin = "anonymous";
      image.src = url;
      image.onload = () => {
        setImageCache((current) => ({ ...current, [url]: image }));
      };
      image.onerror = () => {
        setImageCache((current) => ({ ...current, [url]: null }));
      };
    });
  }, [cells, blocks, blockThumbnails, imageCache]);

  const renderedBackgroundFill =
    backgroundFillType === "color"
      ? backgroundFillValue.color || "#ffffff"
      : backgroundFillType === "fabric"
        ? backgroundFillValue.color || "#ffffff"
        : "#ffffff";

  const renderedBindingStroke =
    bindingFillType === "color"
      ? bindingFillValue.color || "#000000"
      : bindingFillType === "fabric"
        ? bindingFillValue.color || "#000000"
        : "#000000";

  const showCellGrid = gridMode !== "off";
  const showCellDots = gridMode === "dots";

  return (
    <div className="quilt-board-container overflow-auto rounded-3xl border border-slate-200 bg-slate-50 p-3 shadow-sm">
      <div style={{ minWidth: stageWidth, minHeight: stageHeight }}>
        <Stage width={stageWidth} height={stageHeight} className="konva-stage">
          <Layer>
            <Rect
              x={boardX}
              y={boardY}
              width={boardWidth}
              height={boardHeight}
              fill={renderedBackgroundFill}
              onClick={() => onBoardClick?.()}
            />

            <Rect
              x={boardX}
              y={boardY}
              width={boardWidth}
              height={boardHeight}
              stroke={renderedBindingStroke}
              strokeWidth={Math.max(bindingPixelSize, 2)}
              listening={false}
            />

            {showCellGrid && (
              <>
                {Array.from({ length: columns + 1 }).map((_, colIndex) => (
                  <Line
                    key={`cell-v-${colIndex}`}
                    points={[
                      boardX + colIndex * renderedCellPixelSize,
                      boardY,
                      boardX + colIndex * renderedCellPixelSize,
                      boardY + boardHeight,
                    ]}
                    stroke="#94a3b8"
                    strokeWidth={
                      colIndex === 0 || colIndex === columns ? 1.5 : 0.7
                    }
                  />
                ))}
                {Array.from({ length: rows + 1 }).map((_, rowIndex) => (
                  <Line
                    key={`cell-h-${rowIndex}`}
                    points={[
                      boardX,
                      boardY + rowIndex * renderedCellPixelSize,
                      boardX + boardWidth,
                      boardY + rowIndex * renderedCellPixelSize,
                    ]}
                    stroke="#94a3b8"
                    strokeWidth={
                      rowIndex === 0 || rowIndex === rows ? 1.5 : 0.7
                    }
                  />
                ))}
              </>
            )}

            {showCellDots &&
              Array.from({ length: rows + 1 }).flatMap((_, rowIndex) =>
                Array.from({ length: columns + 1 }).map((__, colIndex) => (
                  <Circle
                    key={`cell-dot-${rowIndex}-${colIndex}`}
                    x={boardX + colIndex * renderedCellPixelSize}
                    y={boardY + rowIndex * renderedCellPixelSize}
                    radius={2}
                    fill="#94a3b8"
                  />
                )),
              )}

            {cells.map((row, rowIndex) =>
              row.map((cell, colIndex) => {
                if (!cell) return null;

                const x = boardX + colIndex * renderedCellPixelSize;
                const y = boardY + rowIndex * renderedCellPixelSize;
                const key = `cell-${rowIndex}-${colIndex}`;

                if (cell.fillType === "fabric" && cell.fillImageUrl) {
                  const image = imageCache[cell.fillImageUrl];
                  return (
                    <Rect
                      key={key}
                      x={x}
                      y={y}
                      width={renderedCellPixelSize}
                      height={renderedCellPixelSize}
                      fillPatternImage={image || undefined}
                      fillPatternScale={{
                        x: inchesToPixels / 100,
                        y: inchesToPixels / 100,
                      }}
                      fill={image ? undefined : cell.fill || "#ffffff"}
                      onClick={() => onCellClick?.(rowIndex, colIndex)}
                    />
                  );
                }

                return (
                  <Rect
                    key={key}
                    x={x}
                    y={y}
                    width={renderedCellPixelSize}
                    height={renderedCellPixelSize}
                    fill={cell.fill || "transparent"}
                    stroke="rgba(0,0,0,0.08)"
                    strokeWidth={1}
                    onClick={() => onCellClick?.(rowIndex, colIndex)}
                  />
                );
              }),
            )}

            {blocks.map((block, index) => {
              const x = boardX + block.col * renderedCellPixelSize;
              const y = boardY + block.row * renderedCellPixelSize;
              const width = block.width * renderedCellPixelSize;
              const height = block.height * renderedCellPixelSize;
              const thumbnail = blockThumbnails[block.block_design_id];
              const image = thumbnail?.url ? imageCache[thumbnail.url] : null;
              const key = `block-${index}-${block.block_design_id}-${block.instanceId}`;
              const isSelected =
                selectedBlockInstanceId != null &&
                String(selectedBlockInstanceId) === String(block.instanceId);

              const selectedHighlight = isSelected ? (
                <Rect
                  key={`${key}-highlight`}
                  x={x}
                  y={y}
                  width={width}
                  height={height}
                  stroke="black"
                  strokeWidth={4}
                  listening={false}
                />
              ) : null;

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
                const x = event.target.x();
                const y = event.target.y();
                const newCol = Math.round((x - boardX) / renderedCellPixelSize);
                const newRow = Math.round((y - boardY) / renderedCellPixelSize);
                onBlockMove?.(block.instanceId, newRow, newCol);
              };

              if (!image) {
                return (
                  <Fragment key={key}>
                    <Rect
                      x={x}
                      y={y}
                      width={width}
                      height={height}
                      fill="rgba(15, 23, 42, 0.1)"
                      stroke="#0c4d70"
                      strokeWidth={2}
                      onClick={(event) => {
                        event.cancelBubble = true;
                        onBlockClick?.(block.instanceId);
                      }}
                      draggable
                      dragBoundFunc={dragBoundFunc}
                      onDragEnd={handleDragEnd}
                    />
                    {selectedHighlight}
                  </Fragment>
                );
              }

              return (
                <Fragment key={key}>
                  <KonvaImage
                    x={x}
                    y={y}
                    width={width}
                    height={height}
                    image={image || undefined}
                    onClick={(event) => {
                      event.cancelBubble = true;
                      onBlockClick?.(block.instanceId);
                    }}
                    draggable
                    dragBoundFunc={dragBoundFunc}
                    onDragEnd={handleDragEnd}
                  />
                  {selectedHighlight}
                </Fragment>
              );
            })}

            {showCenterGuides && (
              <>
                <Line
                  points={[stageWidth / 2, 0, stageWidth / 2, stageHeight]}
                  stroke="#00a802"
                  dash={[8, 6]}
                  strokeWidth={1}
                />
                <Line
                  points={[0, stageHeight / 2, stageWidth, stageHeight / 2]}
                  stroke="#00a802"
                  dash={[8, 6]}
                  strokeWidth={1}
                />
              </>
            )}
          </Layer>
        </Stage>
      </div>
    </div>
  );
}
