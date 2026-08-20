import { Rect } from "react-konva";

export default function QuiltBoardBackground({
  boardX,
  boardY,
  boardWidth,
  boardHeight,
  renderedBackgroundFill,
  renderedBindingStroke,
  bindingPixelSize,
  onBoardClick,
}) {
  return (
    <>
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
    </>
  );
}
