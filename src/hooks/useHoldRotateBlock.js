import {useRef, useEffect, useCallback } from "react";

export function useHoldRotateBlock(selectedBlockPlacement, onRotateBlock) {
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

  const startRotateHold = useCallback(() => {
    if (!placementRef.current) return;

    clearRotateTimer();

    const rotateStep = () => {
      const currentPlacement = placementRef.current;
      if (!currentPlacement) return;

      const currentRotation = Number(currentPlacement.rotation ?? 0);
      const nextRotation = (currentRotation + 2) % 360;

      onRotateBlock(currentPlacement.instanceId, nextRotation);
    };

    rotateStep();
    rotateTimerRef.current = window.setInterval(rotateStep, 50);
  }, [clearRotateTimer, onRotateBlock]);

  useEffect(() => {
    return () => clearRotateTimer();
  }, [clearRotateTimer]);

  const bindRotateHoldHandlers = useCallback(() => {
    const stopAndClear = (event) => {
      event.stopPropagation();
      clearRotateTimer();
    };

    return {
      onMouseDown: (event) => {
        event.preventDefault();
        event.stopPropagation();
        startRotateHold();
      },
      onMouseUp: stopAndClear,
      onMouseLeave: stopAndClear,
      onMouseOut: stopAndClear,
      onTouchStart: (event) => {
        event.preventDefault();
        event.stopPropagation();
        startRotateHold();
      },
      onTouchEnd: stopAndClear,
      onTouchCancel: stopAndClear,
    };
  }, [clearRotateTimer, startRotateHold]);

  return {
    bindRotateHoldHandlers,
    clearRotateTimer,
  };
}