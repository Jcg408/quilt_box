import { HexColorPicker } from "react-colorful";

function ShapeProperties({
  selectedShape,
  selectedCount,
  fillColor,
  strokeColor,
  strokeWidth,
  colorHistory,
  showFillPicker,
  setShowFillPicker,
  showStrokePicker,
  setShowStrokePicker,
  fillPickerRef,
  strokePickerRef,
  handleFillColorChange,
  handleFillColorTextChange,
  handleStrokeColorChange,
  handleStrokeColorTextChange,
  handleStrokeWidthChange,
  copyFillToStroke,
  copyStrokeToFill,
  applyHistoryColor,
  clearColorHistory,
  width,
  height,
  radius,
  handleWidthChange,
  handleHeightChange,
  handleRadiusChange,
  swatches,
  swatchesLoading,
  swatchesError,
  fillDragMode,
  onToggleFillDragMode,
  onUpdateShape,
}) {
  if (!selectedShape) {
    return (
      <div className="empty-state">
        {selectedCount > 1 ? (
          <p className="multi-selection">
            {selectedCount} shapes selected
            <br />
            <small>Switch to Shape Actions to manage your selection</small>
          </p>
        ) : (
          <p className="no-selection">Select a shape to edit its properties</p>
        )}
      </div>
    );
  }

  const hasWidthHeight =
    selectedShape.type === "rectangle" ||
    selectedShape.type === "square" ||
    selectedShape.type === "parallelogram";
  const hasRadius = selectedShape.radius !== undefined;

  return (
    <div className="properties-content">
      <div className="property-group">
        <label>Fill Type</label>
        <div className="fill-type-options">
          <button
            type="button"
            className={`fill-type-button ${selectedShape.fillType === "color" ? "active" : ""}`}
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
            className={`fill-type-button ${selectedShape.fillType === "image" ? "active" : ""}`}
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

      {selectedShape.fillType === "color" ? (
        <div className="property-group">
          <div className="label-with-hint">
            <label>Fill Color</label>
            <span className="inline-help">Click swatch to open palette</span>
          </div>
          <div className="color-input-group">
            <div className="color-picker-wrapper" ref={fillPickerRef}>
              <button
                className="color-swatch"
                style={{ backgroundColor: fillColor || "#ffffff" }}
                onClick={() => setShowFillPicker(!showFillPicker)}
                title="Click to open color picker"
              />
              {showFillPicker && (
                <div className="color-picker-popover color-picker-popover--side">
                  <HexColorPicker
                    color={fillColor || "#ffffff"}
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
      ) : (
        <div className="property-group">
          <label>Fabric Swatch</label>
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
      )}

      <div className="property-group">
        <div className="label-with-hint">
          <label>Stroke Color</label>
          <span className="inline-help">Click swatch to open palette</span>
        </div>
        <div className="color-input-group">
          <div className="color-picker-wrapper" ref={strokePickerRef}>
            <button
              className="color-swatch"
              style={{ backgroundColor: strokeColor || "#0c4d70" }}
              onClick={() => setShowStrokePicker(!showStrokePicker)}
              title="Click to open color picker"
            />
            {showStrokePicker && (
              <div className="color-picker-popover">
                <HexColorPicker
                  color={strokeColor || "#0c4d70"}
                  onChange={handleStrokeColorChange}
                />
              </div>
            )}
          </div>
          <input
            type="text"
            value={strokeColor}
            onChange={handleStrokeColorTextChange}
            className="color-text"
            placeholder="Enter hex code here"
          />
        </div>
        <button
          onClick={copyFillToStroke}
          className="copy-color-btn"
          title="Copy fill color to stroke"
        >
          ← Copy from Fill
        </button>
      </div>

      {selectedShape.fillType === "color" && colorHistory.length > 0 && (
        <div className="property-group">
          <label>Recent Colors</label>
          <div className="color-history">
            <div className="color-history-row">
              <span className="history-label">Fill:</span>
              {colorHistory.map((color) => (
                <button
                  key={`fill-${color}`}
                  className="history-color-swatch"
                  style={{ backgroundColor: color }}
                  onClick={() => applyHistoryColor(color, true)}
                  title={`Apply ${color} to fill`}
                />
              ))}
            </div>
            <div className="color-history-row">
              <span className="history-label">Stroke:</span>
              {colorHistory.map((color) => (
                <button
                  key={`stroke-${color}`}
                  className="history-color-swatch"
                  style={{ backgroundColor: color }}
                  onClick={() => applyHistoryColor(color, false)}
                  title={`Apply ${color} to stroke`}
                />
              ))}
            </div>
            <div className="history-clear-row">
              <button
                type="button"
                className="clear-history-button"
                onClick={clearColorHistory}
              >
                Clear recent colors
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="property-group property-row">
        <div className="field-inline">
          <label htmlFor="stroke-width">Stroke Width (px)</label>
          <input
            id="stroke-width"
            type="number"
            value={strokeWidth}
            onChange={handleStrokeWidthChange}
            min="0"
            max="5"
            step="0.5"
            className="number-input number-input--small"
          />
        </div>
        <button
          type="button"
          className={`aspect-ratio-button ${selectedShape.aspectRatioLocked ? "locked" : "unlocked"}`}
          onClick={() =>
            onUpdateShape(selectedShape.id, {
              aspectRatioLocked: !selectedShape.aspectRatioLocked,
            })
          }
          title={
            selectedShape.aspectRatioLocked
              ? "Unlock to resize freely"
              : "Lock to resize proportionally"
          }
        >
          {selectedShape.aspectRatioLocked
            ? "Aspect Ratio: Locked"
            : "Aspect Ratio: Unlocked"}
        </button>
      </div>

      {hasRadius && (
        <div className="property-group">
          <label>Radius (inches)</label>
          <input
            type="number"
            value={radius}
            onChange={handleRadiusChange}
            min="0.1"
            step="0.1"
            className="number-input"
          />
        </div>
      )}

      {hasWidthHeight && (
        <div className="property-group size-row">
          <div className="field-inline">
            <label htmlFor="width-inches">Width (inches)</label>
            <input
              id="width-inches"
              type="number"
              value={width}
              onChange={handleWidthChange}
              min="0.1"
              step="0.1"
              className="number-input number-input--small"
            />
          </div>
          <div className="field-inline">
            <label htmlFor="height-inches">Height (inches)</label>
            <input
              id="height-inches"
              type="number"
              value={height}
              onChange={handleHeightChange}
              min="0.1"
              step="0.1"
              className="number-input number-input--small"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default ShapeProperties;
