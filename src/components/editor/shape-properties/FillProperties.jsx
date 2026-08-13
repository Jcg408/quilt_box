import { HexColorPicker } from "react-colorful";

export default function FillProperties({
  selectedShape,
  fillColor,
  showFillPicker,
  setShowFillPicker,
  handleFillColorChange,
  handleFillColorTextChange,
  copyStrokeToFill,
  swatches,
  swatchesLoading,
  swatchesError,
  fillDragMode,
  onToggleFillDragMode,
  onUpdateShape,
  applyHistoryColor,
  clearColorHistory,
  colorHistory,
  fillPickerRef,
}) {
  const isImageFill = selectedShape.fillType === "image";
  const fillValue = fillColor || "#ffffff";

  return (
    <>
      <div className="relative text-center visible mb-4 text-sm font-semibold">
        <label >Choose Fill Type</label>
        <div className="flex mt-1 gap-4 sm:gap-6 justify-center">
          <button
            type="button"
            className={`btn-fill-type ${!isImageFill ? "active" : ""}`}
            onClick={() =>
              onUpdateShape(selectedShape.id, {
                fillType: "color",
                fillImageUrl: null,
              })
            }
          >
            Color
          </button>
          <button
            type="button"
            className={`btn-fill-type ${isImageFill ? "active" : ""}`}
            onClick={() =>
              onUpdateShape(selectedShape.id, {
                fillType: "image",
                fillImageUrl: swatches?.[0]?.image_url || null,
                fillPatternScale: 0.25,
                fillPatternRepeat: "no-repeat",
                fillPatternOffset: { x: 0, y: 0 },
              })
            }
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
                value={selectedShape.fillImageUrl || ""}
                onChange={(event) =>
                  onUpdateShape(selectedShape.id, {
                    fillType: "image",
                    fillImageUrl: event.target.value || null,
                  })
                }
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
                  value={selectedShape.fillPatternScale ?? 1}
                  min="0.05"
                  step="0.1"
                  className="number-input"
                  onChange={(event) =>
                    onUpdateShape(selectedShape.id, {
                      fillPatternScale: Number(event.target.value) || 1,
                    })
                  }
                />
              </div>

              <div className="property-group fabric-offset-row">
                <div>
                  <label>Fabric Offset X</label>
                  <input
                    type="number"
                    value={selectedShape.fillPatternOffset?.x ?? 0}
                    step="1"
                    className="number-input number-input--small"
                    onChange={(event) =>
                      onUpdateShape(selectedShape.id, {
                        fillPatternOffset: {
                          ...(selectedShape.fillPatternOffset || {
                            x: 0,
                            y: 0,
                          }),
                          x: Number(event.target.value) || 0,
                        },
                      })
                    }
                  />
                </div>
                <div>
                  <label>Fabric Offset Y</label>
                  <input
                    type="number"
                    value={selectedShape.fillPatternOffset?.y ?? 0}
                    step="1"
                    className="number-input number-input--small"
                    onChange={(event) =>
                      onUpdateShape(selectedShape.id, {
                        fillPatternOffset: {
                          ...(selectedShape.fillPatternOffset || {
                            x: 0,
                            y: 0,
                          }),
                          y: Number(event.target.value) || 0,
                        },
                      })
                    }
                  />
                </div>
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-600">
              No fabric swatches available.
            </p>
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
                  <HexColorPicker
                    color={fillValue}
                    onChange={handleFillColorChange}
                  />
                </div>
              )}
            </div>
            <input
              type="text"
              value={fillColor}
              onChange={handleFillColorTextChange}
              className="color-text"
              placeholder="Enter hex code here"
            />
          </div>
          <button
            onClick={copyStrokeToFill}
            className="copy-color-btn"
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
