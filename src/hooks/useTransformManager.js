import { useEffect, useRef, useCallback } from "react";

export function useTransformManager(transformingIds) {
  const transformerRef = useRef(null);
  const groupRef = useRef(null);
  const shapeRefs = useRef({});

  const handleTransformStart = useCallback((e) => {
    if (transformerRef.current) {
      const anchorName = transformerRef.current.getActiveAnchor();
      if (anchorName === "rotater") {
        const container = e.target.getStage().container();
        container.style.cursor = "grabbing";
      }
    }
  }, []);

  const handleTransformEndCursor = useCallback((e) => {
    const container = e.target.getStage().container();
    container.style.cursor = "default";
  }, []);

  useEffect(() => {
    if (transformingIds.length === 0 || !transformerRef.current) return;

    if (transformingIds.length > 1 && groupRef.current) {
      transformerRef.current.nodes([groupRef.current]);
      transformerRef.current.getLayer().batchDraw();
      return;
    }

    const transformingNodes = transformingIds
      .map((id) => shapeRefs.current[id])
      .filter((node) => node);

    if (transformingNodes.length > 0) {
      transformerRef.current.nodes(transformingNodes);
      transformerRef.current.getLayer().batchDraw();
    }
  }, [transformingIds]);

  return {
    transformerRef,
    groupRef,
    shapeRefs,
    handleTransformStart,
    handleTransformEndCursor,
  };
}
