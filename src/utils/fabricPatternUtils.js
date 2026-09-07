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
  rotation = 0,
  canvasZoom = 1,
}) {
  const zoomValue = Number.isFinite(Number(canvasZoom)) ? Number(canvasZoom) : 1;
  const numericScale =
    typeof fillPatternScale === "number"
      ? fillPatternScale
      : Number(fillPatternScale?.x ?? fillPatternScale?.y ?? 1);

  const normalizedScale = {
    x:
      typeof fillPatternScale === "number"
        ? fillPatternScale * zoomValue
        : Number(fillPatternScale?.x ?? 1) * zoomValue,
    y:
      typeof fillPatternScale === "number"
        ? fillPatternScale * zoomValue
        : Number(fillPatternScale?.y ?? 1) * zoomValue,
  };

  const resolvedOffset =
    normalizedScale.x === 0 && normalizedScale.y === 0
      ? {
          x: fillPatternOffset?.x ?? 0,
          y: fillPatternOffset?.y ?? 0,
        }
      : {
          x: fillPatternOffset?.x ?? 0,
          y: fillPatternOffset?.y ?? 0,
        };

  return {
    fillPatternImage: image || undefined,
    fillPatternScale: normalizedScale,
    fillPatternOffset: resolvedOffset,
    fillPatternRepeat: fillPatternRepeat || "repeat",
    fillPatternRotation: rotation ? -rotation : undefined,
    fillPatternOpacity: image ? 1 : undefined,
  };
}
