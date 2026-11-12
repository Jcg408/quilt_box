import { Rect, Circle, Line, RegularPolygon, Path, Shape } from "react-konva";
import { getFabricPatternProps } from "../../utils/fabricPatternUtils.js";
import { useFabricPatternHandling } from "../../hooks/useFabricPatternHandling.js";

function calculateScaleNormalization(scaleX, scaleY) {
  const normalizedScaleX = Math.abs(scaleX === 0 ? 1 : scaleX ?? 1) || 1;
  const normalizedScaleY = Math.abs(scaleY === 0 ? 1 : scaleY ?? 1) || 1;
  return { normalizedScaleX, normalizedScaleY };
}

function calculateFabricPatternProps(shape, fillImage) {
  if (shape.fillType !== "image" || !fillImage) {
    return {};
  }

  const { normalizedScaleX, normalizedScaleY } = calculateScaleNormalization(
    shape.scaleX,
    shape.scaleY,
  );

  return getFabricPatternProps({
    image: fillImage,
    fillPatternScale: {
      x: 1 / normalizedScaleX,
      y: 1 / normalizedScaleY,
    },
    fillPatternOffset: {
      x: (shape.fillPatternOffset?.x ?? 0) / normalizedScaleX,
      y: (shape.fillPatternOffset?.y ?? 0) / normalizedScaleY,
    },
    fillPatternRepeat: shape.fillPatternRepeat || "repeat",
    fillPatternRotation: shape.fillPatternRotation ?? 0,
    fillPatternFlipX: shape.fillPatternFlipX ?? false,
    fillPatternFlipY: shape.fillPatternFlipY ?? false,
  });
}

/**
 * Renders a single shape based on its type
 * @param {object} shape - Shape data
 * @param {boolean} isSelected - Whether the shape is selected
 * @param {Array} transformingIds - IDs of shapes being transformed
 * @param {object} shapeRefs - Ref object to store shape node references
 * @param {number} canvasWidth - Canvas width for boundary constraints
 * @param {number} canvasHeight - Canvas height for boundary constraints
 * @param {function} handleSelect - Click handler
 * @param {function} handleDoubleClick - Double-click handler
 * @param {function} handleDragMove - Drag move handler
 * @param {function} handleDragEnd - Drag end handler
 * @param {function} handleTransformEnd - Transform end handler
 * @param {boolean} inGroup - Whether shape is inside a Group (disables individual dragging)
 */
export function ShapeRenderer({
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
  inGroup = false,
}) {
  const isSelectionOnly = isSelected && !transformingIds.includes(shape.id);

  const selectionProps = isSelectionOnly
    ? {
        stroke: "#0b50ea",
        strokeWidth: Math.max(shape.strokeWidth, 1),
        dash: [10, 4],
      }
    : {};

  const { fillImage, handleFabricPointerDown, handleFabricPointerMove, handleFabricPointerUp } =
    useFabricPatternHandling(shape, fillDragMode, updateShapeById);

  const patternProps = calculateFabricPatternProps(shape, fillImage);

  const handleTransform = (e) => {
    if (shape.fillType !== "image" || !fillImage) return;
    const node = e.target;
    const scaleX = node.scaleX() || 1;
    const scaleY = node.scaleY() || 1;
    const { normalizedScaleX, normalizedScaleY } = calculateScaleNormalization(scaleX, scaleY);

    node.fillPatternScale({
      x: 1 / normalizedScaleX,
      y: 1 / normalizedScaleY,
    });
    node.fillPatternOffset({
      x: (shape.fillPatternOffset?.x ?? 0) / normalizedScaleX,
      y: (shape.fillPatternOffset?.y ?? 0) / normalizedScaleY,
    });
    node.fillPatternRotation(shape.fillPatternRotation ?? 0);
    node.fillPatternRepeat(shape.fillPatternRepeat || "repeat");
    node.getLayer()?.batchDraw();
  };

  const setShapeRef = (node) => {
    if (!shapeRefsRef?.current) return;
    shapeRefsRef.current[shape.id] = node;
  };

  const commonProps = {
    ref: setShapeRef,
    x: shape.x,
    y: shape.y,
    fill:
      shape.fillType === "image" ? (fillImage ? undefined : shape.fill || "#ffffff") : shape.fill,
    ...patternProps,
    stroke: shape.stroke,
    strokeWidth: shape.strokeWidth,
    strokeScaleEnabled: false,
    rotation: shape.rotation,
    scaleX: shape.scaleX,
    scaleY: shape.scaleY,
    draggable:
      !fillDragMode &&
      !inGroup &&
      (selectedIds.includes(shape.id) || (transformingIds.includes(shape.id) && !shape.locked)),
    dragBoundFunc: (pos) => {
      const node = shapeRefsRef.current[shape.id];
      if (!node) return pos;

      const box = node.getClientRect({
        relativeTo: node.getParent(),
        skipStroke: true,
        skipShadow: true,
      });
      const currentX = node.x();
      const currentY = node.y();

      const deltaX = pos.x - currentX;
      const deltaY = pos.y - currentY;
      const newBoxX = box.x + deltaX;
      const newBoxY = box.y + deltaY;

      let constrainedX = pos.x;
      let constrainedY = pos.y;

      if (newBoxX < 0) {
        constrainedX = pos.x - newBoxX;
      } else if (newBoxX + box.width > canvasWidth) {
        constrainedX = pos.x - (newBoxX + box.width - canvasWidth);
      }

      if (newBoxY < 0) {
        constrainedY = pos.y - newBoxY;
      } else if (newBoxY + box.height > canvasHeight) {
        constrainedY = pos.y - (newBoxY + box.height - canvasHeight);
      }

      return { x: constrainedX, y: constrainedY };
    },
    onPointerDown: (e) => {
      handleSelect(shape.id, e);
      handleFabricPointerDown(e);
    },
    onDblClick: (e) => handleDoubleClick(shape.id, e),
    onDblTap: (e) => handleDoubleClick(shape.id, e),
    onPointerMove: handleFabricPointerMove,
    onPointerUp: handleFabricPointerUp,
    onDragMove: (e) => handleDragMove(shape.id, e, selectedIds, shapeRefsRef),
    onDragEnd: (e) => handleDragEnd(shape.id, e, selectedIds),
    onTransform: handleTransform,
    onTransformEnd: (e) => handleTransformEnd(shape.id, e),
    onMouseEnter: (e) => {
      const container = e.target.getStage().container();
      if (shape.locked) {
        container.style.cursor = "not-allowed";
      } else if (transformingIds.includes(shape.id)) {
        container.style.cursor = "crosshair";
      } else {
        container.style.cursor = "pointer";
      }
    },
    onMouseLeave: (e) => {
      const container = e.target.getStage().container();
      container.style.cursor = "default";
    },
    onDragStart: (e) => {
      const container = e.target.getStage().container();
      container.style.cursor = "grabbing";
    },
    ...selectionProps,
  };

  const rectShapeTypes = ["rectangle", "square", "parallelogram"];

  if (rectShapeTypes.includes(shape.type)) {
    const rectProps = {
      width: shape.width,
      height: shape.height,
    };

    if (shape.type === "parallelogram") {
      rectProps.skewX = shape.skewX;
      rectProps.skewY = shape.skewY || 0;
    }

    return <Rect key={shape.id} {...commonProps} {...rectProps} />;
  }

  if (shape.type === "circle") {
    return <Circle key={shape.id} {...commonProps} radius={shape.radius} />;
  }

  if (shape.type === "quarter-circle") {
    return (
      <Shape
        key={shape.id}
        {...commonProps}
        // Provide custom widths and heights so transformers and boundaries can see sizing
        width={shape.radius}
        height={shape.radius}
        sceneFunc={function (ctx, shapeNode) {
          const r = shapeNode.width();
          ctx.beginPath();
          // Shift origin coordinates entirely so drawing starts inside the strict 0,0 box limits
          ctx.moveTo(0, r);
          ctx.arc(0, r, r, -Math.PI / 2, 0, false);
          ctx.closePath();
          ctx.fillStrokeShape(shapeNode);
        }}
        clientRectFunc={function () {
          return {
            x: 0,
            y: 0,
            width: this.width(),
            height: this.height(),
          };
        }}
      />
    );
  }

  if (shape.type === "right-triangle") {
    return <Path key={shape.id} {...commonProps} data={shape.data} />;
  }

  if (shape.type === "diamond") {
    const width = shape.width || 100;
    const height = shape.height || 120;

    const diamondData = `M 0 ${-height / 2} L ${width / 2} 0 L 0 ${height / 2} L ${-width / 2} 0 Z`;

    return <Path key={shape.id} {...commonProps} data={diamondData} />;
  }

  if (shape.type === "triangle" || shape.type === "hexagon" || shape.type === "pentagon") {
    return (
      <RegularPolygon key={shape.id} {...commonProps} radius={shape.radius} sides={shape.sides} />
    );
  }

  if (shape.type === "line") {
    return (
      <Line
        key={shape.id}
        {...commonProps}
        points={shape.points}
        lineCap="square"
        hitStrokeWidth={30}
      />
    );
  }

  if (shape.type === "path") {
    return <Path key={shape.id} {...commonProps} data={shape.data} />;
  }

  return null;
}
