import { Rect } from "react-konva";

export default function QuiltBoardBackground({
  boardX,
  boardY,
  boardWidth,
  boardHeight,
  renderedBackgroundFill,
  renderedBackgroundPatternImage,
  renderedBindingStroke,
  bindingPixelSize,
  renderedCellPixelSize,
  inchesToPixels,
  onBoardClick,
}) {
  const handleBoardClick = (event) => {
    const stage = event.target.getStage();
    if (!stage) return;
    const pointer = stage.getPointerPosition();
    if (!pointer) return;

    const localX = pointer.x - boardX;
    const localY = pointer.y - boardY;
    if (
      localX < 0 ||
      localY < 0 ||
      localX >= boardWidth ||
      localY >= boardHeight
    ) {
      return;
    }

    const row = Math.floor(localY / renderedCellPixelSize);
    const col = Math.floor(localX / renderedCellPixelSize);
    onBoardClick?.(row, col);
  };

  return (
    <>
      <Rect
        x={boardX}
        y={boardY}
        width={boardWidth}
        height={boardHeight}
        fill={
          renderedBackgroundPatternImage ? undefined : renderedBackgroundFill
        }
        fillPatternImage={renderedBackgroundPatternImage}
        fillPatternRepeat={
          renderedBackgroundPatternImage ? "repeat" : undefined
        }
        fillPatternScale={
          renderedBackgroundPatternImage
            ? { x: inchesToPixels / 100, y: inchesToPixels / 100 }
            : undefined
        }
        onClick={handleBoardClick}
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
    </>
  );
}
