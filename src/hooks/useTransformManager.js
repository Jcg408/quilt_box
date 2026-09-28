import { useEffect, useRef } from "react";

export function useTransformManager(transformingIds) {
  const transformerRef = useRef(null);
  const groupRef = useRef(null);
  const shapeRefs = useRef({});

  const handleTransformStart = (event) => {
    if (!transformerRef.current) return;

    const anchorName = transformerRef.current.getActiveAnchor();
    if (anchorName === "rotater") {
      const container = event.target.getStage().container();
      container.style.cursor = "grabbing";
    }
  };

  const handleTransformEndCursor = (event) => {
    const container = event.target.getStage().container();
    container.style.cursor = "default";
  };

  useEffect(() => {
    if (transformingIds.length === 0 || !transformerRef.current) return;

    if (transformingIds.length > 1 && groupRef.current) {
      transformerRef.current.nodes([groupRef.current]);
      transformerRef.current.getLayer().batchDraw();
      return;
    }

    const transformingNodes = transformingIds.map((id) => shapeRefs.current[id]).filter(Boolean);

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
