import { Rect, Circle, Wedge, RegularPolygon } from "react-konva";

/**
 * Renders a single shape based on its type
 * @param {object} shape - Shape data
 * @param {boolean} isSelected - Whether the shape is selected
 * @param {Array} transformingIds - IDs of shapes being transformed
 * @param {object} shapeRefs - Ref object to store shape node references
 * @param {function} handleSelect - Click handler
 * @param {function} handleDoubleClick - Double-click handler
 * @param {function} handleDragEnd - Drag end handler
 * @param {function} handleTransformEnd - Transform end handler
 */
export function ShapeRenderer({
  shape,
  isSelected,
  selectedIds,
  transformingIds,
  shapeRefs,
  handleSelect,
  handleDoubleClick,
  handleDragEnd,
  handleTransformEnd,
}) {
  const commonProps = {
    ref: (node) => {
      shapeRefs.current[shape.id] = node;
    },
    x: shape.x,
    y: shape.y,
    fill: shape.fill,
    stroke: shape.stroke,
    strokeWidth: isSelected ? 2 : shape.strokeWidth,
    strokeScaleEnabled: false,
    rotation: shape.rotation,
    scaleX: shape.scaleX,
    scaleY: shape.scaleY,
    draggable: (selectedIds.includes(shape.id) || transformingIds.includes(shape.id) && !shape.locked),
    // onClick: (e) => handleSelect(shape.id, e),
    // onTap: (e) => handleSelect(shape.id, e),
    onPointerDown: (e) => handleSelect(shape.id, e),
    onDblClick: (e) => handleDoubleClick(shape.id, e),
    onDblTap: (e) => handleDoubleClick(shape.id, e),
    onDragEnd: (e) => handleDragEnd(shape.id, e),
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
  };

  if (shape.type === "rectangle" || shape.type === "square") {
    return (
      <Rect
        key={shape.id}
        {...commonProps}
        width={shape.width}
        height={shape.height}
      />
    );
  }

  if (shape.type === "parallelogram") {
    return (
      <Rect
        key={shape.id}
        {...commonProps}
        width={shape.width}
        height={shape.height}
        skewX={shape.skewX}
        skewY={shape.skewY || 0}
      />
    );
  }

  if (shape.type === "circle") {
    return <Circle key={shape.id} {...commonProps} radius={shape.radius} />;
  }

  if (shape.type === "half-circle" || shape.type === "quarter-circle") {
    return (
      <Wedge
        key={shape.id}
        {...commonProps}
        radius={shape.radius}
        angle={shape.angle}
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

  return null;
}
