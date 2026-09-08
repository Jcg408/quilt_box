export const ZOOM_STEP_INCHES = 0.25;
export const MIN_ZOOM_INCHES = 0.5;
export const MAX_ZOOM_INCHES = 12;

export function clampZoomValue(value, min = MIN_ZOOM_INCHES, max = MAX_ZOOM_INCHES) {
  return Math.min(max, Math.max(min, value));
}

export function getZoomStep(currentValue, direction, min = MIN_ZOOM_INCHES, max = MAX_ZOOM_INCHES) {
  const nextValue = currentValue + direction * ZOOM_STEP_INCHES;
  return clampZoomValue(nextValue, min, max);
}

export function zoomValueByDirection(
  currentValue,
  direction,
  min = MIN_ZOOM_INCHES,
  max = MAX_ZOOM_INCHES,
) {
  return getZoomStep(currentValue, direction, min, max);
}
