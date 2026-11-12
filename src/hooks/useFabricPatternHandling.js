import { useEffect, useRef, useState } from "react";

export function useFabricPatternHandling(shape, fillDragMode, updateShapeById) {
  const [fillImage, setFillImage] = useState(null);
  const dragPatternRef = useRef(null);

  useEffect(() => {
    if (shape.fillType !== "image" || !shape.fillImageUrl) {
      setFillImage(null);
      return undefined;
    }

    const image = new window.Image();
    image.crossOrigin = "anonymous";

    const handleLoad = () => setFillImage(image);
    const handleError = () => setFillImage(null);

    image.addEventListener("load", handleLoad);
    image.addEventListener("error", handleError);
    image.src = shape.fillImageUrl;

    if (image.complete && image.naturalWidth > 0) {
      handleLoad();
    }

    return () => {
      image.removeEventListener("load", handleLoad);
      image.removeEventListener("error", handleError);
    };
  }, [shape.fillType, shape.fillImageUrl]);

  useEffect(() => {
    if (!fillDragMode) return undefined;

    const handleGlobalPointerUp = () => {
      if (!dragPatternRef.current) return;
      dragPatternRef.current = null;
      const stageContainer = document.querySelector(".konva-stage");
      if (stageContainer) {
        stageContainer.style.cursor = "crosshair";
      }
    };

    window.addEventListener("pointerup", handleGlobalPointerUp);
    window.addEventListener("pointercancel", handleGlobalPointerUp);

    return () => {
      window.removeEventListener("pointerup", handleGlobalPointerUp);
      window.removeEventListener("pointercancel", handleGlobalPointerUp);
    };
  }, [fillDragMode]);

  const handleFabricPointerDown = (e) => {
    if (!fillDragMode || shape.locked) return;
    const stage = e.target.getStage();
    const pointer = stage.getPointerPosition();
    if (!pointer) return;

    const container = stage.container();
    dragPatternRef.current = {
      startX: pointer.x,
      startY: pointer.y,
      offsetX: shape.fillPatternOffset?.x ?? 0,
      offsetY: shape.fillPatternOffset?.y ?? 0,
      container,
    };

    container.style.cursor = "grabbing";
  };

  const handleFabricPointerMove = (e) => {
    if (!fillDragMode || !dragPatternRef.current) return;
    const stage = e.target.getStage();
    const pointer = stage.getPointerPosition();
    if (!pointer) return;

    const { startX, startY, offsetX, offsetY } = dragPatternRef.current;
    const deltaX = pointer.x - startX;
    const deltaY = pointer.y - startY;

    updateShapeById(
      shape.id,
      {
        fillPatternOffset: {
          x: offsetX - deltaX,
          y: offsetY - deltaY,
        },
      },
      { saveHistory: false },
    );
  };

  const handleFabricPointerUp = () => {
    if (!fillDragMode || !dragPatternRef.current) return;
    const { container } = dragPatternRef.current;
    dragPatternRef.current = null;
    if (container) {
      container.style.cursor = "crosshair";
    }
  };

  return {
    fillImage,
    handleFabricPointerDown,
    handleFabricPointerMove,
    handleFabricPointerUp,
  };
}
