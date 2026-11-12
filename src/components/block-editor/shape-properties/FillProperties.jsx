import { useEffect, useState } from "react";
import HexColorField from "../../ui/HexColorField.jsx";

export default function FillProperties({
  selectedShape,
  selectedIds,
  fillColor,
  showFillPicker,
  setShowFillPicker,
  swatches,
  swatchesLoading,
  swatchesError,
  fillDragMode,
  onToggleFillDragMode,
  onUpdateShape,
  updateShapesByIds,
  fillPickerRef,
  onFillTypeChange,
  handleFillColorChange,
  handleFillColorTextChange,
}) {
  const [pendingFillType, setPendingFillType] = useState(selectedShape.fillType);
  const [pendingFillColor, setPendingFillColor] = useState(fillColor || "#a6b9ca");
  const [pendingFillImageUrl, setPendingFillImageUrl] = useState(selectedShape.fillImageUrl || "");
  const [pendingPatternOffset, setPendingPatternOffset] = useState(
    selectedShape.fillPatternOffset || { x: 0, y: 0 },
  );
  const [pendingPatternRepeat, setPendingPatternRepeat] = useState(
    selectedShape.fillPatternRepeat || "repeat",
  );
  const [pendingPatternFlipX, setPendingPatternFlipX] = useState(
    selectedShape.fillPatternFlipX ?? false,
  );
  const [pendingPatternFlipY, setPendingPatternFlipY] = useState(
    selectedShape.fillPatternFlipY ?? false,
  );

  useEffect(() => {
    setPendingFillType(selectedShape.fillType);
    setPendingFillColor(fillColor || "#a6b9ca");
    setPendingFillImageUrl(selectedShape.fillImageUrl || "");
    setPendingPatternOffset(selectedShape.fillPatternOffset || { x: 0, y: 0 });
    setPendingPatternRepeat(selectedShape.fillPatternRepeat || "repeat");
    setPendingPatternFlipX(selectedShape.fillPatternFlipX ?? false);
    setPendingPatternFlipY(selectedShape.fillPatternFlipY ?? false);
  }, [selectedShape, fillColor]);

  const isImageFill = pendingFillType === "image";
 
  const handleApplyFill = () => {
    if (!isImageFill) {
      handleFillColorChange?.(pendingFillColor);
    }

    const fillUpdate = {
      fillType: pendingFillType,
      fillImageUrl: isImageFill ? pendingFillImageUrl || null : null,
      fill: !isImageFill ? pendingFillColor : undefined,
      fillPatternRepeat: isImageFill ? pendingPatternRepeat : undefined,
      fillPatternOffset: isImageFill ? pendingPatternOffset : undefined,
      fillPatternFlipX: isImageFill ? pendingPatternFlipX : undefined,
      fillPatternFlipY: isImageFill ? pendingPatternFlipY : undefined,
      stroke: isImageFill ? "transparent" : undefined
    };

    if (selectedIds?.length > 1) {
      updateShapesByIds?.(selectedIds, fillUpdate);
    } else {
      onUpdateShape(selectedShape.id, fillUpdate);
    }
  };

  const handleClearFill = () => {
    const clearUpdate = {
      fillType: pendingFillType === "image" ? pendingFillType : "color",
      fill: "transparent",
      fillImageUrl: null,
      stroke: "#0c4d70",
      fillPatternRepeat: undefined,
      fillPatternOffset: undefined,
      fillPatternFlipX: undefined,
      fillPatternFlipY: undefined,
    };

    setPendingFillColor("");
    setPendingFillImageUrl("");
    setPendingPatternFlipX(false);
    setPendingPatternFlipY(false);

    if (selectedIds?.length > 1) {
      updateShapesByIds?.(selectedIds, clearUpdate);
    } else {
      onUpdateShape(selectedShape.id, clearUpdate);
    }
  };

  return (
    <>
      <div className="relative text-center visible mb-4 text-sm font-semibold">
        <label>Choose Fill Type</label>
        <div className="flex mt-3 gap-4 sm:gap-6 justify-center">
          <button
            type="button"
            className={`btn-fill-type ${pendingFillType !== "image" ? "active" : ""}`}
            onClick={() => {
              const nextType = "color";
              setPendingFillType(nextType);
              onFillTypeChange?.(nextType);
              if (selectedShape) {
                handleFillColorChange?.(pendingFillColor || fillColor || "#a6b9ca");
              }
            }}
          >
            Color
          </button>
          <button
            type="button"
            className={`btn-fill-type ${
              pendingFillType === "image" ? "active" : ""
            }`}
            onClick={() => {
              const nextType = "image";
              setPendingFillType(nextType);
              onFillTypeChange?.(nextType);
            }}
          >
            Fabric
          </button>
        </div>
      </div>

      {isImageFill ? (
        <div className="relative visible mb-4">
          <label className="text-sm sm:text-normal mb-2 font-semibold">Fabric Swatch</label>
          {swatchesLoading ? (
            <p className="text-sm text-slate-600">Loading swatches...</p>
          ) : swatchesError ? (
            <p className="text-sm text-red-600">{swatchesError}</p>
          ) : swatches?.length > 0 ? (
            <>
              <select
                value={pendingFillImageUrl}
                onChange={(event) => setPendingFillImageUrl(event.target.value)}
                className="rounded border border-theme-blue py-1 mx-2 text-xs"
              >
                <option value="">Choose fabric swatch</option>
                {swatches.map((swatch, index) => (
                  <option key={swatch.id} value={swatch.image_url}>
                    {swatch.name || `Fabric ${index + 1}`}
                  </option>
                ))}
              </select>

              <div className="mt-3 flex items-center justify-between gap-3">
                <button
                  type="button"
                  className="btn-shape-fill-action"
                  onClick={handleApplyFill}
                  disabled={isImageFill && !pendingFillImageUrl}
                >
                  Apply Fill
                </button>
                <button
                  type="button"
                  className="btn-shape-fill-action"
                  onClick={handleClearFill}
                  disabled={selectedShape?.fill === "transparent"}
                >
                  Clear Fill
                </button>
              </div>

              <div className="mt-2">
                <h3 className="text-sm font-semibold mb-3">Position Fabric:</h3>
                <div className="space-y-2">
                  <button
                    type="button"
                    className={`btn-position-fabric w-full ${fillDragMode ? "active" : ""}`}
                    onClick={() => onToggleFillDragMode(!fillDragMode)}
                    title="Click to enable fabric dragging, click again to disable"
                  >
                    Drag Fabric
                  </button>
                  <button
                    type="button"
                    className="btn-flip-fabric w-full"
                    onClick={() => {
                      const newFlipX = !pendingPatternFlipX;
                      setPendingPatternFlipX(newFlipX);
                      const fillUpdate = {
                        fillType: pendingFillType,
                        fillImageUrl: isImageFill ? pendingFillImageUrl || null : null,
                        fillPatternRepeat: isImageFill ? pendingPatternRepeat : undefined,
                        fillPatternOffset: isImageFill ? pendingPatternOffset : undefined,
                        fillPatternRotation: selectedShape.fillPatternRotation ?? 0,
                        fillPatternFlipX: newFlipX,
                        fillPatternFlipY: pendingPatternFlipY,
                      };
                      if (selectedIds?.length > 1) {
                        updateShapesByIds?.(selectedIds, fillUpdate);
                      } else {
                        onUpdateShape(selectedShape.id, fillUpdate);
                      }
                    }}
                    title="Flip fabric horizontally"
                  >
                    Flip Horizontal
                  </button>
                  <button
                    type="button"
                    className="btn-flip-fabric w-full"
                    onClick={() => {
                      const newFlipY = !pendingPatternFlipY;
                      setPendingPatternFlipY(newFlipY);
                      const fillUpdate = {
                        fillType: pendingFillType,
                        fillImageUrl: isImageFill ? pendingFillImageUrl || null : null,
                        fillPatternRepeat: isImageFill ? pendingPatternRepeat : undefined,
                        fillPatternOffset: isImageFill ? pendingPatternOffset : undefined,
                        fillPatternRotation: selectedShape.fillPatternRotation ?? 0,
                        fillPatternFlipX: pendingPatternFlipX,
                        fillPatternFlipY: newFlipY,
                      };
                      if (selectedIds?.length > 1) {
                        updateShapesByIds?.(selectedIds, fillUpdate);
                      } else {
                        onUpdateShape(selectedShape.id, fillUpdate);
                      }
                    }}
                    title="Flip fabric vertically"
                  >
                    Flip Vertical
                  </button>
                </div>
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-600">No fabric swatches available.</p>
          )}
        </div>
      ) : (
        <div className="property-group">
          <div className="label-with-hint">
            <label>Fill Color</label>
            <span className="inline-help">Click swatch to open palette</span>
          </div>
          <div className="color-input-group">
            <div className="color-picker-wrapper">
              <HexColorField
                value={pendingFillColor}
                onChange={(color) => {
                  setPendingFillColor(color);
                  handleFillColorChange?.(color);
                  handleFillColorTextChange?.({ target: { value: color } });
                }}
                showPicker={showFillPicker}
                setShowPicker={setShowFillPicker}
                pickerRef={fillPickerRef}
                placeholder="Enter hex code here"
                swatchTitle="Click to open color picker"
                inputClassName="color-text"
                swatchClassName="color-swatch"
                popoverClassName="color-picker-popover color-picker-popover--side"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
