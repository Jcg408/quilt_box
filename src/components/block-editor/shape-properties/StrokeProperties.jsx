import HexColorField from "../../ui/HexColorField.jsx";

export default function StrokeProperties({
  strokeColor,
  showStrokePicker,
  setShowStrokePicker,
  strokePickerRef,
  handleStrokeColorChange,
  strokeWidth,
  handleStrokeWidthChange,
  copyFillToStroke,
}) {
  return (
    <>
      <div className="property-group">
        <div className="label-with-hint">
          <label>Stroke Color</label>
          <span className="inline-help">Click swatch to open palette</span>
        </div>
        <div className="color-input-group">
          <div className="color-picker-wrapper">
            <HexColorField
              value={strokeColor}
              onChange={handleStrokeColorChange}
              showPicker={showStrokePicker}
              setShowPicker={setShowStrokePicker}
              pickerRef={strokePickerRef}
              placeholder="Enter hex code here"
              swatchTitle="Click to open color picker"
              inputClassName="color-text"
              swatchClassName="color-swatch"
              popoverClassName="color-picker-popover"
            />
          </div>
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
