import { useMemo, useRef } from "react";
import { Stage, Layer, Rect } from "react-konva";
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
  selectedCellRange,
  isSelecting = false,
  onCellClick,
  onBlockClick,
  onBlockMove,
  onBoardClick,
  onClearSelection,
  onBeginCellSelection,
  onUpdateCellSelection,
  onEndCellSelection,
  stageRef,
}) {
  const { stageWidth, stageHeight, renderedCellPixelSize, inchesToPixels } = useQuiltScale({
    rows,
    columns,
    cellSizeInches,
    bindingWidthInches,
  });

  const bindingPixelSize = bindingWidthInches * inchesToPixels;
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
    backgroundFillType === "color" ? backgroundFillValue.color || "#ffffff" : "#ffffff";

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
    renderedBindingPatternUrl && imageCache ? imageCache[renderedBindingPatternUrl] : undefined;

  const getBoardCellForPointer = (event) => {
    const stage = event.target.getStage();
    if (!stage) return null;
    const pointer = stage.getPointerPosition();
    if (!pointer) return null;

    const localX = pointer.x - boardX;
    const localY = pointer.y - boardY;
    if (localX < 0 || localY < 0 || localX >= boardWidth || localY >= boardHeight) {
      return null;
    }

    return {
      row: Math.floor(localY / renderedCellPixelSize),
      col: Math.floor(localX / renderedCellPixelSize),
    };
  };

  const pointerDownRef = useRef(false);
  const dragSelectionActiveRef = useRef(false);

  const handleStageMouseDown = (event) => {
    pointerDownRef.current = true;
    dragSelectionActiveRef.current = false;
    const cell = getBoardCellForPointer(event);
    if (cell) {
      onBeginCellSelection?.(cell.row, cell.col);
    } else {
      onClearSelection?.();
    }
  };

  const handleStageMouseMove = (event) => {
    if (!pointerDownRef.current) return;
    const cell = getBoardCellForPointer(event);
    if (cell) {
      dragSelectionActiveRef.current = true;
      onUpdateCellSelection?.(cell.row, cell.col);
    }
  };

  const handleStageMouseUp = () => {
    pointerDownRef.current = false;
    onEndCellSelection?.();
  };

  const selectedRangeBounds = selectedCellRange
    ? {
        startRow: Math.min(selectedCellRange.start.row, selectedCellRange.end.row),
        endRow: Math.max(selectedCellRange.start.row, selectedCellRange.end.row),
        startCol: Math.min(selectedCellRange.start.col, selectedCellRange.end.col),
        endCol: Math.max(selectedCellRange.start.col, selectedCellRange.end.col),
      }
    : null;

  const selectionRect = selectedRangeBounds
    ? {
        x: boardX + selectedRangeBounds.startCol * renderedCellPixelSize,
        y: boardY + selectedRangeBounds.startRow * renderedCellPixelSize,
        width:
          (selectedRangeBounds.endCol - selectedRangeBounds.startCol + 1) * renderedCellPixelSize,
        height:
          (selectedRangeBounds.endRow - selectedRangeBounds.startRow + 1) * renderedCellPixelSize,
      }
    : null;

  return (
    <div
      className="overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-3 shadow-sm"
      onMouseDown={(event) => event.stopPropagation()}
    >
      <div style={{ width: "100%", minHeight: stageHeight }}>
        <Stage
          ref={stageRef}
          width={stageWidth}
          height={stageHeight}
          className="konva-stage"
          onMouseDown={handleStageMouseDown}
          onMouseMove={handleStageMouseMove}
          onMouseUp={handleStageMouseUp}
        >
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
              onBoardClick={(row, col) => {
                if (dragSelectionActiveRef.current) return;
                onBoardClick?.(row, col);
              }}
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
              onCellClick={(row, col) => {
                if (dragSelectionActiveRef.current) return;
                onCellClick?.(row, col);
              }}
            />
            
              {selectionRect && (
              <Rect
                x={selectionRect.x}
                y={selectionRect.y}
                width={selectionRect.width}
                height={selectionRect.height}
                fill="transparent"
                stroke="#0c4d70"
                dash={[8, 6]}
                strokeWidth={3}
                listening={false}
              />
            )}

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
