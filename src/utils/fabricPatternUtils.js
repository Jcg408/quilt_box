import { PIXELS_PER_INCH } from "./constants.js";

export function getFabricPatternProps({
  image,
  fillPatternScale = { x: 1, y: 1 },
  fillPatternOffset = { x: 0, y: 0 },
  fillPatternRepeat = "repeat",
  rotation = 0,
}) {
  return {
    fillPatternImage: image || undefined,
    fillPatternScale,
    fillPatternOffset: {
      x: fillPatternOffset?.x ?? 0,
      y: fillPatternOffset?.y ?? 0,
    },
    fillPatternRepeat: fillPatternRepeat || "repeat",
    fillPatternRotation: rotation ? -rotation : undefined,
    fillPatternOpacity: image ? 1 : undefined,
  };
}
