import { Rect } from "react-konva";
import { getFabricPatternProps} from "../../utils/fabricPatternUtils.js";

export default function QuiltBoardBackground({
  boardX,
  boardY,
  boardWidth,
  boardHeight,
  renderedBackgroundFill,
  renderedBindingFill,
  renderedBindingPatternImage,
  bindingPixelSize,
  renderedCellPixelSize,
  inchesToPixels,
  onBoardClick,
}) {

  const bindingPatternProps = renderedBindingPatternImage ? getFabricPatternProps({
    image: renderedBindingPatternImage,
    fillPatternRepeat: "repeat",
  }) : {};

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

  const boardRectProps = {
    x: boardX,
    y: boardY,
    width: boardWidth,
    height: boardHeight,
    fill: renderedBackgroundFill,
    onClick: handleBoardClick,
  };

  const topBindingRectProps = {
    x: 0,
    y: 0,
    width: boardWidth + bindingPixelSize * 2,
    height: bindingPixelSize,
    fill: renderedBindingPatternImage ? undefined : renderedBindingFill,
    listening: false,
    ...bindingPatternProps
  };

  const leftBindingRectProps = {
    x: 0,
    y: bindingPixelSize,
    width: bindingPixelSize,
    height: boardHeight,
    fill: renderedBindingPatternImage ? undefined : renderedBindingFill,
    listening: false,
    ...bindingPatternProps
  };

  const rightBindingRectProps = {
    x: boardX + boardWidth,
    y: bindingPixelSize,
    width: bindingPixelSize,
    height: boardHeight,
    fill: renderedBindingPatternImage ? undefined : renderedBindingFill,
    listening: false,
    ...bindingPatternProps
  };

  const bottomBindingRectProps = {
    x: 0,
    y: boardY + boardHeight,
    width: boardWidth + bindingPixelSize * 2,
    height: bindingPixelSize,
    fill: renderedBindingPatternImage ? undefined : renderedBindingFill,
    listening: false,
    ...bindingPatternProps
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
