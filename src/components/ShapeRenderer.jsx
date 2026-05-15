import {
  Rect,
  Circle,
  Line,
  Wedge,
  RegularPolygon,
  Path,
  Shape,
} from "react-konva";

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
  shapeRefs,
  canvasWidth,
  canvasHeight,
  handleSelect,
  handleDoubleClick,
  handleDragMove,
  handleDragEnd,
  handleTransformEnd,
  inGroup = false,
}) {
  const isSelectionOnly = isSelected && !transformingIds.includes(shape.id);

  const selectionProps = isSelectionOnly
    ? {
        stroke: "#0b50ea",
        strokeWidth: Math.max(shape.strokeWidth, 2),
        dash: [6, 4],
        shadowColor: "#3c0593",
        shadowBlur: 12,
        shadowOpacity: 0.6,
      }
    : {};

  const commonProps = {
    ref: (node) => {
      shapeRefs.current[shape.id] = node;
    },
    x: shape.x,
    y: shape.y,
    fill: shape.fill,
    stroke: shape.stroke,
    strokeWidth: shape.strokeWidth,
    strokeScaleEnabled: false,
    rotation: shape.rotation,
    scaleX: shape.scaleX,
    scaleY: shape.scaleY,
    draggable:
      !inGroup &&
      (selectedIds.includes(shape.id) ||
        (transformingIds.includes(shape.id) && !shape.locked)),
    dragBoundFunc: (pos) => {
      // Get the shape node to calculate its bounding box
      const node = shapeRefs.current[shape.id];
      if (!node) return pos;

      // Use bounding box approach for all shapes
      const box = node.getClientRect({ relativeTo: node.getParent() });
      const currentX = node.x();
      const currentY = node.y();

      // Calculate how much the position is changing
      const deltaX = pos.x - currentX;
      const deltaY = pos.y - currentY;

      // Calculate where the bounding box would be at the new position
      const newBoxX = box.x + deltaX;
      const newBoxY = box.y + deltaY;

      // Constrain the position to keep bounds within canvas
      let constrainedX = pos.x;
      let constrainedY = pos.y;

      // Adjust if left edge would go out
      if (newBoxX < 0) {
        constrainedX = pos.x - newBoxX;
      }
      // Adjust if right edge would go out
      else if (newBoxX + box.width > canvasWidth) {
        constrainedX = pos.x - (newBoxX + box.width - canvasWidth);
      }

      // Adjust if top edge would go out
      if (newBoxY < 0) {
        constrainedY = pos.y - newBoxY;
      }
      // Adjust if bottom edge would go out
      else if (newBoxY + box.height > canvasHeight) {
        constrainedY = pos.y - (newBoxY + box.height - canvasHeight);
      }

      return { x: constrainedX, y: constrainedY };
    },
    onPointerDown: (e) => handleSelect(shape.id, e),
    onDblClick: (e) => handleDoubleClick(shape.id, e),
    onDblTap: (e) => handleDoubleClick(shape.id, e),
    onDragMove: (e) => handleDragMove(shape.id, e, selectedIds, shapeRefs),
    onDragEnd: (e) => handleDragEnd(shape.id, e, selectedIds),
    onTransformEnd: (e) => handleTransformEnd(shape.id, e),
    onMouseEnter: (e) => {
      const container = e.target.getStage().container();
      if (shape.locked) {
        container.style.cursor = "not-allowed";
      } else if (transformingIds.includes(shape.id)) {
        container.style.cursor = "grab";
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

  if (shape.type === "half-circle") {
    return (
      <Wedge
        key={shape.id}
        {...commonProps}
        radius={shape.radius}
        angle={shape.angle}
      />
    );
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

  if (
    shape.type === "triangle" ||
    shape.type === "hexagon" ||
    shape.type === "pentagon" ||
    shape.type === "octagon"
  ) {
    return (
      <RegularPolygon
        key={shape.id}
        {...commonProps}
        radius={shape.radius}
        sides={shape.sides}
      />
    );
  }

  if (shape.type === "line") {
    return (
      <Line
        key={shape.id}
        {...commonProps}
        points={shape.points}
        lineCap="square"
        hitStrokeWidth={10}
      />
    );
  }

  if (shape.type === "path") {
    return <Path key={shape.id} {...commonProps} data={shape.data} />;
  }

  return null;
}
