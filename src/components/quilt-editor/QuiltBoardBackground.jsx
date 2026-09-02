import { Rect } from "react-konva";
import { getFabricPatternProps } from "../../utils/fabricPatternUtils.js";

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
    if (localX < 0 || localY < 0 || localX >= boardWidth || localY >= boardHeight) {
      return;
    }

    const row = Math.floor(localY / renderedCellPixelSize);
    const col = Math.floor(localX / renderedCellPixelSize);
    onBoardClick?.(row, col);
  };

  const boardPatternProps = renderedBackgroundPatternImage
    ? getFabricPatternProps({
        image: renderedBackgroundPatternImage,
        fillPatternOffset: { x: 0, y: 0 },
        fillPatternRepeat: "repeat",
        rotation: 0,
      })
    : {};

  const bindingPatternProps = (patternImage, x, y, width, height) =>
    patternImage
      ? getFabricPatternProps({
          image: patternImage,
          fillPatternOffset: { x: 0, y: 0 },
          fillPatternRepeat: "repeat",
          rotation: 0,
        })
      : {};

  const boardRectProps = {
    x: boardX,
    y: boardY,
    width: boardWidth,
    height: boardHeight,
    fill: renderedBackgroundPatternImage ? undefined : renderedBackgroundFill,
    ...boardPatternProps,
    onClick: handleBoardClick,
  };

  const topBindingRectProps = {
    x: 0,
    y: 0,
    width: boardWidth + bindingPixelSize * 2,
    height: bindingPixelSize,
    fill: renderedBindingPatternImage ? undefined : renderedBindingFill,
    ...bindingPatternProps(renderedBindingPatternImage, 0, 0),
    listening: false,
  };

  const leftBindingRectProps = {
    x: 0,
    y: bindingPixelSize,
    width: bindingPixelSize,
    height: boardHeight,
    fill: renderedBindingPatternImage ? undefined : renderedBindingFill,
    ...bindingPatternProps(renderedBindingPatternImage, 0, bindingPixelSize),
    listening: false,
  };

  const rightBindingRectProps = {
    x: boardX + boardWidth,
    y: bindingPixelSize,
    width: bindingPixelSize,
    height: boardHeight,
    fill: renderedBindingPatternImage ? undefined : renderedBindingFill,
    ...bindingPatternProps(renderedBindingPatternImage, boardX + boardWidth, bindingPixelSize),
    listening: false,
  };

  const bottomBindingRectProps = {
    x: 0,
    y: boardY + boardHeight,
    width: boardWidth + bindingPixelSize * 2,
    height: bindingPixelSize,
    fill: renderedBindingPatternImage ? undefined : renderedBindingFill,
    ...bindingPatternProps(renderedBindingPatternImage, 0, boardY + boardHeight),
    listening: false,
  };

  return (
    <>
      <Rect {...boardRectProps} />
      <Rect {...topBindingRectProps} />
      <Rect {...leftBindingRectProps} />
      <Rect {...rightBindingRectProps} />
      <Rect {...bottomBindingRectProps} />
    </>
  );
}
