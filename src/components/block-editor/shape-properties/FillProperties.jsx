import { useEffect, useState } from "react";
import { HexColorPicker } from "react-colorful";

export default function FillProperties({
  selectedShape,
  selectedIds,
  selectedCount,
  fillColor,
  showFillPicker,
  setShowFillPicker,
  copyStrokeToFill,
  swatches,
  swatchesLoading,
  swatchesError,
  fillDragMode,
  onToggleFillDragMode,
  onUpdateShape,
  updateShapesByIds,
  applyHistoryColor,
  clearColorHistory,
  colorHistory,
  fillPickerRef,
}) {
  const [pendingFillType, setPendingFillType] = useState(selectedShape.fillType);
  const [pendingFillColor, setPendingFillColor] = useState(fillColor || "#ffffff");
  const [pendingFillImageUrl, setPendingFillImageUrl] = useState(selectedShape.fillImageUrl || "");
  const [pendingPatternScale, setPendingPatternScale] = useState(
    selectedShape.fillPatternScale ?? 1,
  );
  const [pendingPatternOffset, setPendingPatternOffset] = useState(
    selectedShape.fillPatternOffset || { x: 0, y: 0 },
  );
  const [pendingPatternRepeat, setPendingPatternRepeat] = useState(
    selectedShape.fillPatternRepeat || "no-repeat",
  );

  useEffect(() => {
    setPendingFillType(selectedShape.fillType);
    setPendingFillColor(fillColor || "#ffffff");
    setPendingFillImageUrl(selectedShape.fillImageUrl || "");
    setPendingPatternScale(selectedShape.fillPatternScale ?? 1);
    setPendingPatternOffset(selectedShape.fillPatternOffset || { x: 0, y: 0 });
    setPendingPatternRepeat(selectedShape.fillPatternRepeat || "no-repeat");
  }, [selectedShape, fillColor]);

  const isImageFill = pendingFillType === "image";
  const fillValue = pendingFillColor || "#ffffff";

  const handleApplyFill = () => {
    const fillUpdate = {
      fillType: pendingFillType,
      fillImageUrl: isImageFill ? pendingFillImageUrl || null : null,
      fill: !isImageFill ? pendingFillColor : undefined,
      fillPatternScale: isImageFill ? pendingPatternScale : undefined,
      fillPatternRepeat: isImageFill ? pendingPatternRepeat : undefined,
      fillPatternOffset: isImageFill ? pendingPatternOffset : undefined,
    };

    if (selectedIds?.length > 1) {
      updateShapesByIds?.(selectedIds, fillUpdate);
    } else {
      onUpdateShape(selectedShape.id, fillUpdate);
    }
  };

  const applyFillDisabled = isImageFill && !pendingFillImageUrl;

  return (
    <>
      <div className="relative text-center visible mb-4 text-sm font-semibold">
        <label>Choose Fill Type</label>
        <div className="flex mt-1 gap-4 sm:gap-6 justify-center">
          <button
            type="button"
            className={`btn-fill-type ${pendingFillType !== "image" ? "active" : ""}`}
            onClick={() => setPendingFillType("color")}
          >
            Color
          </button>
          <button
            type="button"
            className={`btn-fill-type ${pendingFillType === "image" ? "active" : ""}`}
            onClick={() => setPendingFillType("image")}
          >
            Fabric
          </button>
        </div>
        <div className="mt-3">
          <button
            type="button"
            className="inline-flex items-center rounded-sm bg-theme-blue px-3 py-1 text-xs font-semibold text-white hover:bg-theme-light-blue disabled:opacity-50"
            onClick={handleApplyFill}
            disabled={applyFillDisabled}
          >
            Apply Fill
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
                className="fabric-select"
              >
                <option value="">Choose fabric swatch</option>
                {swatches.map((swatch, index) => (
                  <option key={swatch.id} value={swatch.image_url}>
                    {swatch.name || `Fabric ${index + 1}`}
                  </option>
                ))}
              </select>

              <div className="property-group">
                <label>Fabric Drag</label>
                <button
                  type="button"
                  className={`fill-type-button ${fillDragMode ? "active" : ""}`}
                  onClick={() => onToggleFillDragMode(!fillDragMode)}
                >
                  {fillDragMode ? "Dragging on" : "Enable drag"}
                </button>
              </div>

              <div className="property-group">
                <label>Fabric Scale</label>
                <input
                  type="number"
                  value={pendingPatternScale}
                  min="0.05"
                  step="0.1"
                  className="number-input"
                  onChange={(event) => setPendingPatternScale(Number(event.target.value) || 1)}
                />
              </div>

              <div className="property-group fabric-offset-row">
                <div>
                  <label>Fabric Offset X</label>
                  <input
                    type="number"
                    value={pendingPatternOffset.x}
                    step="1"
                    className="number-input number-input--small"
                    onChange={(event) =>
                      setPendingPatternOffset({
                        ...pendingPatternOffset,
                        x: Number(event.target.value) || 0,
                      })
                    }
                  />
                </div>
                <div>
                  <label>Fabric Offset Y</label>
                  <input
                    type="number"
                    value={pendingPatternOffset.y}
                    step="1"
                    className="number-input number-input--small"
                    onChange={(event) =>
                      setPendingPatternOffset({
                        ...pendingPatternOffset,
                        y: Number(event.target.value) || 0,
                      })
                    }
                  />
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
            <div className="color-picker-wrapper" ref={fillPickerRef}>
              <button
                className="color-swatch"
                style={{ backgroundColor: fillValue }}
                onClick={() => setShowFillPicker(!showFillPicker)}
                title="Click to open color picker"
              />
              {showFillPicker && (
                <div className="color-picker-popover color-picker-popover--side">
                  <HexColorPicker color={fillValue} onChange={setPendingFillColor} />
                </div>
              )}
            </div>
            <input
              type="text"
              value={pendingFillColor}
              onChange={(event) => setPendingFillColor(event.target.value)}
              className="color-text"
              placeholder="Enter hex code here"
            />
          </div>
          <button
            type="button"
            className="copy-color-btn"
            onClick={() => setPendingFillColor(selectedShape.stroke)}
            title="Copy stroke color to fill"
          >
            ← Copy from Stroke
          </button>
        </div>
      )}

      {!isImageFill && colorHistory.length > 0 && (
        <div className="relative overflow-visible mb-5">
          <label>Recent Colors</label>
          <div className="flex flex-col gap-1.5 mt-2 items">
            <div className="flex align-center gap-1">
              <span className="text-xs sm:text-sm text-theme-blue w-11.25">Fill:</span>
              {colorHistory.map((color) => (
                <button
                  key={`fill-${color}`}
                  className="w-3.75 h-3.75 border border-theme-gray rounded-sm cursor-pointer"
                  style={{ backgroundColor: color }}
                  onClick={() => applyHistoryColor(color, true)}
                  title={`Apply ${color} to fill`}
                />
              ))}
            </div>
            <div className="flex align-center gap-1">
              <span className="text-xs sm:text-sm text-theme-blue w-11.25">Stroke:</span>
              {colorHistory.map((color) => (
                <button
                  key={`stroke-${color}`}
                  className="w-3.75 h-3.75 border border-theme-gray rounded-sm cursor-pointer"
                  style={{ backgroundColor: color }}
                  onClick={() => applyHistoryColor(color, false)}
                  title={`Apply ${color} to stroke`}
                />
              ))}
            </div>
            <div className="mt-1.5">
              <button
                type="button"
                className="flex py-1 px-2 rounded-sm text-xs font-semibold text-white bg-theme-blue hover:bg-theme-light-blue"
                onClick={clearColorHistory}
              >
                Clear recent colors
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
