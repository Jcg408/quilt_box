import { useEffect, useRef, useState } from "react";

export function useBoardViewportPan({
  canvasWidth,
  canvasHeight,
  zoom,
  pathEditMode,
  transformingIds,
}) {
  const viewportRef = useRef(null);
  const [stagePosition, setStagePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (zoom <= 1) {
      setStagePosition({ x: 0, y: 0 });
    }
  }, [zoom, canvasWidth, canvasHeight]);

  const boardIsZoomedPastViewport =
    zoom > 1 &&
    (canvasWidth * zoom > (viewportRef.current?.clientWidth ?? canvasWidth) ||
      canvasHeight * zoom > (viewportRef.current?.clientHeight ?? canvasHeight));

  const canPan = boardIsZoomedPastViewport && !pathEditMode && transformingIds.length === 0;

  const handleStageDragEnd = (event) => {
    const nextX = Number.isFinite(event.target.x()) ? event.target.x() : 0;
    const nextY = Number.isFinite(event.target.y()) ? event.target.y() : 0;

    setStagePosition({ x: nextX, y: nextY });
  };

  return {
    viewportRef,
    stagePosition,
    canPan,
    handleStageDragEnd,
  };
}
