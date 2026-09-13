import { useEffect, useRef, useState } from "react";

export function useBoardViewportPan({
  canvasWidth,
  canvasHeight,
  zoom,
  pathEditMode,
  transformingIds,
  selectedIds = [],
}) {
  const viewportRef = useRef(null);
  const [stagePosition, setStagePosition] = useState({ x: 0, y: 0 });

  const boardIsZoomedPastViewport =
    zoom > 1 &&
    (canvasWidth * zoom > (viewportRef.current?.clientWidth ?? canvasWidth) ||
      canvasHeight * zoom > (viewportRef.current?.clientHeight ?? canvasHeight));

  const canPan =
    boardIsZoomedPastViewport &&
    !pathEditMode &&
    transformingIds.length === 0 &&
    selectedIds.length === 0;

  const handleStageDragEnd = (event) => {
    if (!canPan) {
      setStagePosition({ x: 0, y: 0 });
      return;
    }

    const nextX = Number.isFinite(event.target.x()) ? event.target.x() : 0;
    const nextY = Number.isFinite(event.target.y()) ? event.target.y() : 0;

    setStagePosition({ x: nextX, y: nextY });
  };

  useEffect(() => {
    if (!canPan || zoom <= 1) {
      setStagePosition({ x: 0, y: 0 });
    }
  }, [canPan, zoom, canvasWidth, canvasHeight, pathEditMode, transformingIds, selectedIds]);

  return {
    viewportRef,
    stagePosition,
    canPan,
    handleStageDragEnd,
  };
}
