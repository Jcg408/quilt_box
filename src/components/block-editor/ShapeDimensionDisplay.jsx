import { useShapeDimensionInput } from "../../hooks/useShapeDimensionInput.js";

export function ShapeDimensionDisplay({ selectedShape, updateShapeById }) {
  const {
    inputValues,
    isEditing,
    setIsEditing,
    handleInputChange,
    applyDimensions,
    cancelEdit,
    resetToOriginal,
    current,
    original,
  } = useShapeDimensionInput(selectedShape, updateShapeById);

  const shapeTypeName = selectedShape
    ? selectedShape.type === "path"
      ? "Customized"
      : formatShapeType(selectedShape.type)
    : "No Shape Selected";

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
        {selectedShape && <span className="text-xs text-gray-600 opacity-70">#{selectedShape.id}</span>}
      </div>
      {selectedShape ? (
        <>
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
            <div className="flex gap-2 pt-2 border-t border-theme-blue">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsEditing(true);
                }}
                className="flex-1 rounded bg-slate-200 px-2 py-1 text-xs font-semibold text-theme-blue hover:bg-slate-300"
              >
                Edit Dimensions
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  resetToOriginal();
                }}
                className="flex-1 rounded bg-gray-200 px-2 py-1 text-xs font-semibold text-gray-700 hover:bg-gray-300"
                title="Reset to original dimensions"
              >
                Reset
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="py-4 text-center text-xs text-gray-500">
          Select a shape to view and edit dimensions
        </div>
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
