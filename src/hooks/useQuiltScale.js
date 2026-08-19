const MIN_INCHES_TO_PIXELS = 20;
const MAX_INCHES_TO_PIXELS = 60;

export function useQuiltScale({
  rows,
  columns,
  cellSizeInches,
  bindingWidthInches,
}) {
  const quiltWidthInches = columns * cellSizeInches;
  const quiltHeightInches = rows * cellSizeInches;
  const totalWidthInches = quiltWidthInches + bindingWidthInches * 2;
  const totalHeightInches = quiltHeightInches + bindingWidthInches * 2;

  const targetScreenWidth = Math.max(window.innerWidth * 0.95, 320);
  const targetScreenHeight = Math.max(window.innerHeight * 0.95, 320);

  const scaleX = targetScreenWidth / totalWidthInches;
  const scaleY = targetScreenHeight / totalHeightInches;
  const rawScale = Math.min(scaleX, scaleY);
  const inchesToPixels = Math.max(
    MIN_INCHES_TO_PIXELS,
    Math.min(rawScale, MAX_INCHES_TO_PIXELS),
  );

  const renderedCellPixelSize = cellSizeInches * inchesToPixels;
  const stageWidth = totalWidthInches * inchesToPixels;
  const stageHeight = totalHeightInches * inchesToPixels;

  return {
    quiltWidthInches,
    quiltHeightInches,
    totalWidthInches,
    totalHeightInches,
    inchesToPixels,
    renderedCellPixelSize,
    stageWidth,
    stageHeight,
  };
}
