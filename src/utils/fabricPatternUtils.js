import { PIXELS_PER_INCH } from "./constants.js";

export function getQuiltCanvasZoom(inches) {
  if (inches == null || Number.isNaN(Number(inches))) {
    return 1;
  }
  return Number(inches) / PIXELS_PER_INCH;
}

export function getFabricPatternProps({
  image,
  fillPatternScale = { x: 1, y: 1 },
  fillPatternOffset = { x: 0, y: 0 },
  fillPatternRepeat = "repeat",
  fillPatternRotation = 0,
  fillPatternFlipX = false,
  fillPatternFlipY = false,
  canvasZoom = 1,
}) {
  const zoomValue = Number.isFinite(Number(canvasZoom)) ? Number(canvasZoom) : 1;

  let baseScaleX =
    typeof fillPatternScale === "number"
      ? fillPatternScale * zoomValue
      : Number(fillPatternScale?.x ?? 1) * zoomValue;
  
  let baseScaleY =
    typeof fillPatternScale === "number"
      ? fillPatternScale * zoomValue
      : Number(fillPatternScale?.y ?? 1) * zoomValue;

  const normalizedScale = {
    x: fillPatternFlipX ? -baseScaleX : baseScaleX,
    y: fillPatternFlipY ? -baseScaleY : baseScaleY,
  };

  const resolvedOffset = {
    x: fillPatternOffset?.x ?? 0,
    y: fillPatternOffset?.y ?? 0,
  };

  return {
    fillPatternImage: image || undefined,
    fillPatternScale: normalizedScale,
    fillPatternOffset: resolvedOffset,
    fillPatternRepeat: fillPatternRepeat || "repeat",
    fillPatternRotation: fillPatternRotation || 0,
    fillPatternOpacity: image ? 1 : undefined,
  };
}
