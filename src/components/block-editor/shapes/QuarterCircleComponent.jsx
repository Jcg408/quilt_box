import { useCallback, useEffect } from "react";
import Konva from "konva";
import { QuarterCircle } from "../../../shapes/QuarterCircleShape.js";

/**
 * React component wrapper for custom QuarterCircle Konva shape
 * Enables use of custom Konva shape classes in React-Konva
 */
export function QuarterCircleComponent({
  shape,
  isSelected,
  selectedIds,
  transformingIds,
  shapeRefsRef,
  canvasWidth,
  canvasHeight,
  handleSelect,
  handleDoubleClick,
  handleDragMove,
  handleDragEnd,
  handleTransformEnd,
  updateShapeById,
  fillDragMode,
  inGroup,
  radius,
  x,
  y,
  fill,
  stroke,
  strokeWidth,
  rotation,
  scaleX,
  scaleY,
  ...restProps
}) {
  const nodeRef = useCallback(
    (node) => {
      if (!shapeRefsRef?.current || !node) return;
      shapeRefsRef.current[shape.id] = node;
    },
    [shapeRefsRef, shape.id]
  );

  useEffect(() => {
    const node = shapeRefsRef?.current?.[shape.id];
    if (!node) return;

    const handlePointerDown = (e) => {
      handleSelect(shape.id, e);
    };

    const handleDblClick = (e) => {
      handleDoubleClick(shape.id, e);
    };

    const handleDrag = (e) => {
      handleDragMove(shape.id, e, selectedIds, shapeRefsRef);
    };

    const handleDragEnded = (e) => {
      handleDragEnd(shape.id, e, selectedIds);
    };

    const handleTransform = (e) => {
      handleTransformEnd(shape.id, e);
    };

    node.on("pointerdown", handlePointerDown);
    node.on("dblclick", handleDblClick);
    node.on("dblclick", handleDblClick);
    node.on("dragmove", handleDrag);
    node.on("dragend", handleDragEnded);
    node.on("transform", handleTransform);

    return () => {
      node.off("pointerdown", handlePointerDown);
      node.off("dblclick", handleDblClick);
      node.off("dragmove", handleDrag);
      node.off("dragend", handleDragEnded);
      node.off("transform", handleTransform);
    };
  }, [shape.id, handleSelect, handleDoubleClick, handleDragMove, handleDragEnd, handleTransformEnd, selectedIds, shapeRefsRef]);

  // Use createPortal pattern - render into a Konva layer
  return (
    <Konva.Shape
      ref={nodeRef}
      x={x}
      y={y}
      fill={fill}
      stroke={stroke}
      strokeWidth={strokeWidth}
      rotation={rotation}
      scaleX={scaleX}
      scaleY={scaleY}
      draggable={!fillDragMode && !inGroup && (selectedIds.includes(shape.id) || (transformingIds.includes(shape.id) && !shape.locked))}
      radius={radius}
      {...(isSelected && !transformingIds.includes(shape.id) ? { strokeDash: [10, 4] } : {})}
    >
      {/* This approach doesn't work for custom shapes - need different strategy */}
    </Konva.Shape>
  );
}
