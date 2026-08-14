import { useEffect, useMemo, useState } from "react";
import { Stage, Layer, Rect, Image as KonvaImage, Line } from "react-konva";
import GridRenderer from "../block-editor/GridRenderer.jsx";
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
  onCellClick,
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

  return (
    <div
      className="quilt-board-container"
      style={{ width: stageWidth, height: stageHeight }}
    >
      <Stage width={stageWidth} height={stageHeight} className="konva-stage">
        <Layer>
          <Rect
            x={boardX}
            y={boardY}
            width={boardWidth}
            height={boardHeight}
            fill={renderedBackgroundFill}
          />

          <Rect
            x={boardX}
            y={boardY}
            width={boardWidth}
            height={boardHeight}
            stroke={renderedBindingStroke}
            strokeWidth={bindingPixelSize}
          />

          <GridRenderer
            canvasWidth={stageWidth}
            canvasHeight={stageHeight}
            gridMode={gridMode}
          />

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
            const key = `block-${index}-${block.block_design_id}`;

            return (
              <KonvaImage
                key={key}
                x={x}
                y={y}
                width={width}
                height={height}
                image={image || undefined}
              />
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
  );
}
