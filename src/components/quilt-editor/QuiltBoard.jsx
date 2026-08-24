import { useMemo } from "react";
import { Stage, Layer } from "react-konva";
import { useQuiltScale } from "../../hooks/useQuiltScale.js";
import { useBoardImageCache } from "../../hooks/useBoardImageCache.js";
import QuiltBoardBackground from "./QuiltBoardBackground.jsx";
import QuiltBoardGrid from "./QuiltBoardGrid.jsx";
import QuiltBoardCells from "./QuiltBoardCells.jsx";
import QuiltBoardBlocks from "./QuiltBoardBlocks.jsx";
import QuiltBoardGuides from "./QuiltBoardGuides.jsx";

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
  selectedBlockInstanceIds = [],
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

  const imageUrls = useMemo(() => {
    const urls = new Set();

    cells.forEach((row) => {
      row.forEach((cell) => {
        if (cell?.fillType === "fabric" && cell.fillImageUrl) {
          urls.add(cell.fillImageUrl);
        }
      });
    });

    if (backgroundFillType === "fabric" && backgroundFillValue?.url) {
      urls.add(backgroundFillValue.url);
    }

    if (bindingFillType === "fabric" && bindingFillValue?.url) {
      urls.add(bindingFillValue.url);
    }

    blocks.forEach((block) => {
      const thumbnail = blockThumbnails[block.block_design_id];
      if (thumbnail?.url) {
        urls.add(thumbnail.url);
      }
    });

    return Array.from(urls);
  }, [
    cells,
    blocks,
    blockThumbnails,
    backgroundFillType,
    backgroundFillValue,
    bindingFillType,
    bindingFillValue,
  ]);

  const imageCache = useBoardImageCache(imageUrls);

  const renderedBackgroundFill =
    backgroundFillType === "color"
      ? backgroundFillValue.color || "#ffffff"
      : "#ffffff";

  const renderedBackgroundPatternUrl =
    backgroundFillType === "fabric" ? backgroundFillValue?.url : undefined;

  const renderedBackgroundPatternImage =
    renderedBackgroundPatternUrl && imageCache
      ? imageCache[renderedBackgroundPatternUrl]
      : undefined;

  const renderedBindingFill = bindingFillValue.color || "#000000";

  const renderedBindingPatternUrl =
    bindingFillType === "fabric" ? bindingFillValue?.url : undefined;

  const renderedBindingPatternImage =
    renderedBindingPatternUrl && imageCache
      ? imageCache[renderedBindingPatternUrl]
      : undefined;

  return (
    <div className="overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-3 shadow-sm">
      <div style={{ width: "100%", minHeight: stageHeight }}>
        <Stage width={stageWidth} height={stageHeight} className="konva-stage">
          <Layer>
            <QuiltBoardBackground
              boardX={boardX}
              boardY={boardY}
              boardWidth={boardWidth}
              boardHeight={boardHeight}
              renderedBackgroundFill={renderedBackgroundFill}
              renderedBackgroundPatternImage={renderedBackgroundPatternImage}
              renderedBindingFill={renderedBindingFill}
              renderedBindingPatternImage={renderedBindingPatternImage}
              bindingPixelSize={bindingPixelSize}
              renderedCellPixelSize={renderedCellPixelSize}
              inchesToPixels={inchesToPixels}
              onBoardClick={onBoardClick}
            />

            <QuiltBoardGrid
              boardX={boardX}
              boardY={boardY}
              boardWidth={boardWidth}
              boardHeight={boardHeight}
              rows={rows}
              columns={columns}
              renderedCellPixelSize={renderedCellPixelSize}
              gridMode={gridMode}
            />

            <QuiltBoardCells
              cells={cells}
              boardX={boardX}
              boardY={boardY}
              renderedCellPixelSize={renderedCellPixelSize}
              inchesToPixels={inchesToPixels}
              imageCache={imageCache}
              onCellClick={onCellClick}
            />

            <QuiltBoardBlocks
              blocks={blocks}
              boardX={boardX}
              boardY={boardY}
              boardWidth={boardWidth}
              boardHeight={boardHeight}
              renderedCellPixelSize={renderedCellPixelSize}
              blockThumbnails={blockThumbnails}
              imageCache={imageCache}
              selectedBlockInstanceId={selectedBlockInstanceId}
              selectedBlockInstanceIds={selectedBlockInstanceIds}
              onBlockClick={onBlockClick}
              onBlockMove={onBlockMove}
            />

            <QuiltBoardGuides
              stageWidth={stageWidth}
              stageHeight={stageHeight}
              showCenterGuides={showCenterGuides}
            />
          </Layer>
        </Stage>
      </div>
    </div>
  );
}
