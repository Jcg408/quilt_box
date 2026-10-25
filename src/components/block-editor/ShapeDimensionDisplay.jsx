import { useShapeDimensionInput } from "../../hooks/useShapeDimensionInput.js";

export function ShapeDimensionDisplay({ selectedShape, updateShapeById }) {
  const {
    inputValues,
    isEditing,
    setIsEditing,
    handleInputChange,
    applyDimensions,
    cancelEdit,
    current,
    original,
  } = useShapeDimensionInput(selectedShape, updateShapeById);

  // Always visible container - shows content when shape selected, empty state otherwise
  const containerClass = "flex flex-col gap-2 rounded-lg border-2 border-theme-blue bg-gradient-to-br from-[#f0f4f8] to-[#e8f0f6] p-3 font-mono shadow-md min-h-[150px]";
  
  if (!selectedShape) {
    return (
      <div
        className={containerClass}
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-center h-full text-xs text-gray-400">
          Select a shape to view dimensions
        </div>
      </div>
    );
  }

  const shapeTypeName = formatShapeType(selectedShape.type);

  return (
    <div
      className={containerClass}
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between gap-2 border-b-2 border-theme-blue pb-2">
        <span className="text-xs font-bold uppercase tracking-wider text-theme-blue">{shapeTypeName}</span>
        <span className="text-xs text-gray-600 opacity-70">#{selectedShape.id}</span>
      </div>
      <DimensionContent
        current={current}
        original={original}
        isEditing={isEditing}
        inputValues={inputValues}
        onInputChange={handleInputChange}
      />
      {isEditing && (
        <div className="flex gap-2 pt-2 border-t border-theme-blue">
          <button
            onClick={(e) => {
              e.stopPropagation();
              applyDimensions();
            }}
            className="flex-1 rounded bg-theme-blue px-2 py-1 text-xs font-semibold text-white hover:bg-theme-medium-blue"
          >
            Apply
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              cancelEdit();
            }}
            className="flex-1 rounded bg-gray-300 px-2 py-1 text-xs font-semibold text-gray-800 hover:bg-gray-400"
          >
            Cancel
          </button>
        </div>
      )}
      {!isEditing && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsEditing(true);
          }}
          className="rounded bg-slate-200 px-2 py-1 text-xs font-semibold text-theme-blue hover:bg-slate-300"
        >
          Edit Dimensions
        </button>
      )}
    </div>
  );
}

function DimensionContent({ current, original, isEditing, inputValues, onInputChange }) {
  if (current.width !== undefined && current.height !== undefined) {
    return (
      <div className="flex flex-col gap-1.5">
        <DimensionRow label="Original" value={`${original.width.toFixed(2)}" x ${original.height.toFixed(2)}"`} />
        <DimensionInputRow
          label="Width"
          fieldKey="width"
          currentValue={current.width.toFixed(2)}
          inputValue={inputValues.width}
          isEditing={isEditing}
          onChange={onInputChange}
        />
        <DimensionInputRow
          label="Height"
          fieldKey="height"
          currentValue={current.height.toFixed(2)}
          inputValue={inputValues.height}
          isEditing={isEditing}
          onChange={onInputChange}
        />
      </div>
    );
  }

  if (current.sideLength !== undefined) {
    return (
      <div className="flex flex-col gap-1.5">
        <DimensionRow label="Original" value={`S: ${original.sideLength.toFixed(2)}"`} />
        <DimensionInputRow
          label="Side Length"
          fieldKey="sideLength"
          currentValue={current.sideLength.toFixed(2)}
          inputValue={inputValues.sideLength}
          isEditing={isEditing}
          onChange={onInputChange}
        />
      </div>
    );
  }

  if (current.radius !== undefined) {
    return (
      <div className="flex flex-col gap-1.5">
        <DimensionRow label="Original" value={`R: ${original.radius.toFixed(2)}"`} />
        <DimensionInputRow
          label="Radius"
          fieldKey="radius"
          currentValue={current.radius.toFixed(2)}
          inputValue={inputValues.radius}
          isEditing={isEditing}
          onChange={onInputChange}
        />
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

function DimensionInputRow({ label, fieldKey, currentValue, inputValue, isEditing, onChange }) {
  return (
    <div className="flex justify-between items-center gap-2">
      <span className="min-w-16 font-semibold text-theme-blue text-xs">{label}:</span>
      {isEditing ? (
        <input
          type="number"
          step="0.01"
          value={inputValue ?? ""}
          onChange={(e) => onChange(fieldKey, e.target.value)}
          onMouseDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          placeholder={currentValue}
          className="min-w-32 rounded border border-theme-blue bg-white px-1 py-0.5 text-right text-xs font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-theme-blue/50"
        />
      ) : (
        <span className="min-w-32 rounded bg-white/50 px-1 py-0.5 text-right font-medium text-gray-800 text-xs">
          {currentValue}"
        </span>
      )}
    </div>
  );
}

function formatShapeType(type) {
  return type
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
