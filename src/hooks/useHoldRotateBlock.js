import { useRef, useEffect, useCallback } from "react";

// normalize the rotation for positive and negative degrees.
const normalizeRotation = (rotation) => {
  const value = Number(rotation) || 0;
  return ((value % 360) + 360) % 360;
};

export function useHoldRotateBlock(selectedBlockPlacement, onRotateBlock, options = {}) {
  const { snapToGrid = false, snapStep = 5 } = options;
  const rotateTimerRef = useRef(null);
  const placementRef = useRef(selectedBlockPlacement);

  useEffect(() => {
    placementRef.current = selectedBlockPlacement;
  }, [selectedBlockPlacement]);

  const clearRotateTimer = useCallback(() => {
    if (rotateTimerRef.current) {
      clearInterval(rotateTimerRef.current);
      rotateTimerRef.current = null;
    }
  }, []);

  const getNextRotation = useCallback((currentRotation, direction) => {
    const delta = direction === "counterClockwise" ? -1 : 1;

    if (!snapToGrid) {
      return normalizeRotation(currentRotation + delta);
    }
    const rawNext = currentRotation + delta * snapStep;
    const snapped = Math.round(rawNext / snapStep) * snapStep;
    return normalizeRotation(snapped);
  },
  [snapToGrid, snapStep]
);

  const startRotateHold = useCallback(
    (direction = "clockwise") => {
      if (!placementRef.current) return;

      clearRotateTimer();

      const rotateStep = () => {
        const currentPlacement = placementRef.current;
        if (!currentPlacement) return;

        const currentRotation = Number(currentPlacement.rotation ?? 0);
        const nextRotation = getNextRotation(currentRotation, direction);

        onRotateBlock(currentPlacement.instanceId, nextRotation);
      };

      rotateStep();
      rotateTimerRef.current = window.setInterval(rotateStep, 60);
    },
    [clearRotateTimer, getNextRotation, onRotateBlock],
  );

  useEffect(() => {
    return () => clearRotateTimer();
  }, [clearRotateTimer]);

  const bindRotateHoldHandlers = useCallback(
    (direction = "clockwise") => {
      const stopAndClear = (event) => {
        event.stopPropagation();
        clearRotateTimer();
      };

      return {
        onMouseDown: (event) => {
          event.preventDefault();
          event.stopPropagation();
          startRotateHold(direction);
        },
        onMouseUp: stopAndClear,
        onMouseLeave: stopAndClear,
        onMouseOut: stopAndClear,
        onTouchStart: (event) => {
          event.preventDefault();
          event.stopPropagation();
          startRotateHold(direction);
        },
        onTouchEnd: stopAndClear,
        onTouchCancel: stopAndClear,
      };
    },
    [clearRotateTimer, startRotateHold],
  );

  return {
    bindRotateHoldHandlers,
    clearRotateTimer,
  };
}
