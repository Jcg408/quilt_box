import { getShapeDimensions, getShapeOriginalDimensions } from "../../utils/shapeHelpers.js";

export function ShapeDimensionDisplay({ selectedShape }) {
  if (!selectedShape) {
    return null;
  }

  const current = getShapeDimensions(selectedShape);
  const original = getShapeOriginalDimensions(selectedShape);

  const shapeTypeName = selectedShape.type === "path"
    ? "Customized"
    : formatShapeType(selectedShape.type);

  return (
    <div
      className="shape-dimension-container"
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between gap-2 border-b-2 border-theme-blue pb-2">
        <span className="text-xs font-bold uppercase tracking-wider text-theme-blue">{shapeTypeName}</span>
        <span className="text-xs text-gray-600 opacity-70">#{selectedShape.id}</span>
      </div>
      <DimensionContent current={current} original={original} />
    </div>
  );
}

function DimensionContent({ current, original }) {
  if (current.width !== undefined && current.height !== undefined) {
    return (
      <div className="flex flex-col gap-1.5">
        <DimensionRow label="Original" value={`${original.width.toFixed(2)}" x ${original.height.toFixed(2)}"`} />
        <DimensionRow label="Custom Size" value={`${current.width.toFixed(2)}" x ${current.height.toFixed(2)}"`} />
      </div>
    );
  }

  if (current.sideLength !== undefined) {
    return (
      <div className="flex flex-col gap-1.5">
        <DimensionRow label="Original" value={`S: ${original.sideLength.toFixed(2)}"`} />
        <DimensionRow label="Custom Size" value={`S: ${current.sideLength.toFixed(2)}"`} />
      </div>
    );
  }

  if (current.radius !== undefined) {
    return (
      <div className="flex flex-col gap-1.5">
        <DimensionRow label="Original" value={`R: ${original.radius.toFixed(2)}"`} />
        <DimensionRow label="Custom Size" value={`R: ${current.radius.toFixed(2)}"`} />
      </div>
    );
  }

  return null;
}

function DimensionRow({ label, value }) {
  return (
    <div className="flex justify-between items-center gap-2">
      <span className="min-w-16 font-semibold text-theme-blue text-xs">{label}:</span>
      <span className="min-w-32 rounded bg-white/50 px-1 py-0.5 text-right font-medium text-gray-800 text-xs">
        {value}"
      </span>
    </div>
  );
}

function formatShapeType(type) {
  return type
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
