import { HexAlphaColorPicker } from "react-colorful";

export default function StrokeProperties({
  strokeColor,
  showStrokePicker,
  setShowStrokePicker,
  strokePickerRef,
  handleStrokeColorChange,
  handleStrokeColorTextChange,
  strokeWidth,
  handleStrokeWidthChange,
  copyFillToStroke,
}) {
  const strokeValue = strokeColor || "#9fbcd69c";

  return (
    <>
      <div className="property-group">
        <div className="label-with-hint">
          <label>Stroke Color</label>
          <span className="inline-help">Click swatch to open palette</span>
        </div>
        <div className="color-input-group">
          <div className="color-picker-wrapper" ref={strokePickerRef}>
            <button
              className="color-swatch"
              style={{ backgroundColor: strokeValue }}
              onClick={() => setShowStrokePicker(!showStrokePicker)}
              title="Click to open color picker"
            />
            {showStrokePicker && (
              <div className="color-picker-popover">
                <HexAlphaColorPicker
                  color={strokeValue}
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
      </div>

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
          className="copy-color-btn"
          onClick={copyFillToStroke}
          title="Copy fill color to stroke"
        >
          ← Copy from Fill
        </button>
      </div>
    </>
  );
}
