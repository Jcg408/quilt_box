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
  width,
  height,
  radius,
  handleWidthChange,
  handleHeightChange,
  handleRadiusChange,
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
        <label>Fill Color</label>
        <div className="color-input-group">
          <div className="color-picker-wrapper" ref={fillPickerRef}>
            <button
              className="color-swatch"
              style={{ backgroundColor: fillColor }}
              onClick={() => setShowFillPicker(!showFillPicker)}
              title="Click to open color picker"
            />
            {showFillPicker && (
              <div className="color-picker-popover">
                <HexColorPicker
                  color={fillColor}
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
            placeholder="#ffffff"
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

      <div className="property-group">
        <label>Stroke Color</label>
        <div className="color-input-group">
          <div className="color-picker-wrapper" ref={strokePickerRef}>
            <button
              className="color-swatch"
              style={{ backgroundColor: strokeColor }}
              onClick={() => setShowStrokePicker(!showStrokePicker)}
              title="Click to open color picker"
            />
            {showStrokePicker && (
              <div className="color-picker-popover">
                <HexColorPicker
                  color={strokeColor}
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
            placeholder="#0c4d70"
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

      {colorHistory.length > 0 && (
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
          </div>
        </div>
      )}

      <div className="property-group">
        <label>Stroke Width (px)</label>
        <input
          type="number"
          value={strokeWidth}
          onChange={handleStrokeWidthChange}
          min="0"
          max="10"
          step="0.5"
          className="number-input"
        />
      </div>

      <div className="property-group">
        <label>Aspect Ratio</label>
        <button
          className={`lock-button ${selectedShape.aspectRatioLocked ? "locked" : "unlocked"}`}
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
          {selectedShape.aspectRatioLocked ? "🔒 Locked" : "🔓 Unlocked"}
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
        <>
          <div className="property-group">
            <label>Width (inches)</label>
            <input
              type="number"
              value={width}
              onChange={handleWidthChange}
              min="0.1"
              step="0.1"
              className="number-input"
            />
          </div>
          <div className="property-group">
            <label>Height (inches)</label>
            <input
              type="number"
              value={height}
              onChange={handleHeightChange}
              min="0.1"
              step="0.1"
              className="number-input"
            />
          </div>
        </>
      )}

      <div className="shape-info">
        <small>
          <strong>Type:</strong> {selectedShape.type}
        </small>
      </div>
    </div>
  );
}

export default ShapeProperties;
