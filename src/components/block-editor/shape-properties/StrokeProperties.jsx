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
  copyStrokeToFill,
  colorHistory,
  applyHistoryColor,
  clearColorHistory,
}) {
  return (
    <>
      <div className="space-y-3">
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

        <div className="property-group">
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
              className="text-slate-900 border border-slate-300 rounded text-xs sm:text-sm"
            />
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            className="manage-shapes-subaction-btn"
            onClick={copyFillToStroke}
            title="Copy fill color to stroke"
          >
            Copy from Fill
          </button>
          <button
            type="button"
            className="manage-shapes-subaction-btn"
            onClick={copyStrokeToFill}
            title="Copy stroke color to fill"
          >
            Copy from Stroke
          </button>
        </div>

        {colorHistory.length > 0 && (
          <div className="relative overflow-visible">
            <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-theme-blue">
              Recent Colors
            </label>
            <div className="mt-2 flex flex-col gap-2">
              <div className="flex items-center gap-1.5">
                <span className="w-10 text-xs font-medium text-theme-blue">Fill:</span>
                {colorHistory.map((color) => (
                  <button
                    key={`fill-${color}`}
                    className="h-4 w-4 cursor-pointer rounded-sm border border-slate-300"
                    style={{ backgroundColor: color }}
                    onClick={() => applyHistoryColor(color, true)}
                    title={`Apply ${color} to fill`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-10 text-xs font-medium text-theme-blue">Stroke:</span>
                {colorHistory.map((color) => (
                  <button
                    key={`stroke-${color}`}
                    className="h-4 w-4 cursor-pointer rounded-sm border border-slate-300"
                    style={{ backgroundColor: color }}
                    onClick={() => applyHistoryColor(color, false)}
                    title={`Apply ${color} to stroke`}
                  />
                ))}
              </div>
              <button
                type="button"
                className="manage-shapes-clear-history-btn"
                onClick={clearColorHistory}
              >
                Clear recent colors
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
