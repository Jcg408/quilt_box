import { Rect } from "react-konva";

export default function QuiltBoardBackground({
  boardX,
  boardY,
  boardWidth,
  boardHeight,
  renderedBackgroundFill,
  renderedBackgroundPatternImage,
  renderedBindingFill,
  renderedBindingPatternImage,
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
        x={0}
        y={0}
        width={boardWidth + bindingPixelSize * 2}
        height={bindingPixelSize}
        fill={
          renderedBindingPatternImage ? undefined : renderedBindingFill
        }
        fillPatternImage={renderedBindingPatternImage}
        fillPatternRepeat={
          renderedBindingPatternImage ? "repeat" : undefined
        }
        fillPatternScale={
          renderedBindingPatternImage
            ? { x: inchesToPixels / 100, y: inchesToPixels / 100 }
            : undefined
        }
        listening={false}
      />

      <Rect
        x={0}
        y={bindingPixelSize}
        width={bindingPixelSize}
        height={boardHeight}
        fill={
          renderedBindingPatternImage ? undefined : renderedBindingFill
        }
        fillPatternImage={renderedBindingPatternImage}
        fillPatternRepeat={
          renderedBindingPatternImage ? "repeat" : undefined
        }
        fillPatternScale={
          renderedBindingPatternImage
            ? { x: inchesToPixels / 100, y: inchesToPixels / 100 }
            : undefined
        }
        listening={false}
      />

      <Rect
        x={boardX + boardWidth}
        y={bindingPixelSize}
        width={bindingPixelSize}
        height={boardHeight}
        fill={
          renderedBindingPatternImage ? undefined : renderedBindingFill
        }
        fillPatternImage={renderedBindingPatternImage}
        fillPatternRepeat={
          renderedBindingPatternImage ? "repeat" : undefined
        }
        fillPatternScale={
          renderedBindingPatternImage
            ? { x: inchesToPixels / 100, y: inchesToPixels / 100 }
            : undefined
        }
        listening={false}
      />

      <Rect
        x={0}
        y={boardY + boardHeight}
        width={boardWidth + bindingPixelSize * 2}
        height={bindingPixelSize}
        fill={
          renderedBindingPatternImage ? undefined : renderedBindingFill
        }
        fillPatternImage={renderedBindingPatternImage}
        fillPatternRepeat={
          renderedBindingPatternImage ? "repeat" : undefined
        }
        fillPatternScale={
          renderedBindingPatternImage
            ? { x: inchesToPixels / 100, y: inchesToPixels / 100 }
            : undefined
        }
        listening={false}
      />
    </>
  );
}
