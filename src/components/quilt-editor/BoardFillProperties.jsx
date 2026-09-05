import { HexAlphaColorPicker } from "react-colorful";
import { useBoardFillProperties } from "../../hooks/useBoardFillProperties.js";

export default function BoardFillProperties({
  backgroundFillType,
  backgroundFillValue,
  cellFillType,
  cellFillValue,
  selectedCellRange,
  onApplySelectedCellFill,
  onUpdateBoardAppearance,
  onApplyRecentColor,
}) {
  const {
    backgroundFillPickerRef,
    cellFillPickerRef,
    showBackgroundFillPicker,
    setShowBackgroundFillPicker,
    showCellFillPicker,
    setShowCellFillPicker,
    cellFillColor,
    backgroundColor,
    colorHistory,
    recentTarget,
    setRecentTarget,
    swatches,
    swatchesLoading,
    swatchesError,
    handleCellFillColorChange,
    handleCellFillColorTextChange,
    handleBackgroundFillColorChange,
    handleBackgroundFillColorTextChange,
    addToColorHistory,
    handleBackgroundFillTypeChange,
    handleCellFabricChange,
    handleBackgroundFabricChange,
    handleCellFillTypeChange,
    clearColorHistory,
    handleColorHistorySelect,
  } = useBoardFillProperties({
    cellFillType,
    cellFillValue,
    backgroundFillType,
    backgroundFillValue,
    onUpdateBoardAppearance,
    onApplyRecentColor,
  });

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-theme-blue">
      <div className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em]">
        Cell Color & Fabric Fill
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={`btn-fill-type ${cellFillType === "color" ? "active" : ""}`}
          onClick={() => handleCellFillTypeChange("color")}
        >
          Color Fill
        </button>
        <button
          type="button"
          className={`btn-fill-type ${cellFillType === "fabric" ? "active" : ""}`}
          onClick={() => handleCellFillTypeChange("fabric")}
        >
          Fabric Fill
        </button>
      </div>
      <div className="pt-3">
        <button
          type="button"
          className="inline-flex items-center rounded-sm bg-theme-blue px-3 py-1 text-xs font-semibold text-white hover:bg-theme-light-blue disabled:opacity-50"
          onClick={() => {
            if (cellFillType === "color") {
              addToColorHistory(cellFillColor);
            }
            onApplySelectedCellFill?.();
          }}
          disabled={!selectedCellRange}
        >
          Apply Fill
        </button>
      </div>
      {cellFillType === "color" ? (
        <div className="space-y-3">
          <div className="relative flex flex-wrap items-center gap-3">
            <label htmlFor="picker">Click to open palette</label>
            <button
              type="button"
              className="color-swatch"
              style={{ backgroundColor: cellFillColor }}
              onClick={() => setShowCellFillPicker((current) => !current)}
            />
            {showCellFillPicker && (
              <div
                ref={cellFillPickerRef}
                className="color-picker-popover color-picker-popover--side z-50"
              >
                <HexAlphaColorPicker color={cellFillColor} onChange={handleCellFillColorChange} />
              </div>
            )}
            <input
              type="text"
              value={cellFillColor}
              onChange={handleCellFillColorTextChange}
              className="color-text"
              placeholder="Enter hex code"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-1">
          {swatchesLoading ? (
            <p className="text-sm text-slate-600">Loading swatches...</p>
          ) : swatchesError ? (
            <p className="text-sm text-red-600">{swatchesError}</p>
          ) : (
            <>
              <select
                value={cellFillValue?.url || ""}
                onChange={handleCellFabricChange}
                className="board-control-placement"
              >
                <option value="">Choose fabric swatch</option>
                {swatches?.map((swatch) => (
                  <option key={swatch.id} value={swatch.image_url}>
                    {swatch.name || `Fabric ${swatch.id}`}
                  </option>
                ))}
              </select>
            </>
          )}
        </div>
      )}
      <div className="pt-4 text-xs sm:text-sm font-semibold uppercase tracking-[0.16em]">
        Background Fill
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={`btn-fill-type ${backgroundFillType === "color" ? "active" : ""}`}
          onClick={() => handleBackgroundFillTypeChange("color")}
        >
          Color
        </button>
        <button
          type="button"
          className={`btn-fill-type ${backgroundFillType === "fabric" ? "active" : ""}`}
          onClick={() => handleBackgroundFillTypeChange("fabric")}
        >
          Fabric
        </button>
      </div>
      {backgroundFillType === "color" ? (
        <div className="space-y-3">
          <div className="text-xs font-medium text-theme-blue">Fill Color</div>
          <div className="relative flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="color-swatch"
              style={{ backgroundColor: backgroundColor }}
              onClick={() => setShowBackgroundFillPicker((current) => !current)}
              title="Click to open color picker"
            />
            {showBackgroundFillPicker && (
              <div
                ref={backgroundFillPickerRef}
                className="color-picker-popover color-picker-popover--side z-50"
              >
                <HexColorPicker
                  color={backgroundColor}
                  onChange={handleBackgroundFillColorChange}
                />
              </div>
            )}
            <input
              type="text"
              value={backgroundColor}
              onChange={handleBackgroundFillColorTextChange}
              className="color-text"
              placeholder="Enter hex code"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="text-xs font-medium text-theme-blue">Fabric Swatch</div>
          {swatchesLoading ? (
            <p className="text-sm text-slate-600">Loading swatches...</p>
          ) : swatchesError ? (
            <p className="text-sm text-red-600">{swatchesError}</p>
          ) : (
            <select
              value={backgroundFillValue?.url || ""}
              onChange={handleBackgroundFabricChange}
              className="board-control-placement"
            >
              <option value="">Choose fabric swatch</option>
              {swatches?.map((swatch) => (
                <option key={swatch.id} value={swatch.image_url}>
                  {swatch.name || `Fabric ${swatch.id}`}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {colorHistory.length > 0 && (
        <div className="space-y-3">
          <div className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-theme-blue">
            Recent Colors
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-xs text-theme-blue">Apply recent color to:</span>
            <button
              type="button"
              className={`btn-fill-type ${recentTarget === "cell" ? "active" : ""}`}
              onClick={() => setRecentTarget("cell")}
            >
              Cell
            </button>
            <button
              type="button"
              className={`btn-fill-type ${recentTarget === "background" ? "active" : ""}`}
              onClick={() => setRecentTarget("background")}
            >
              Background
            </button>
          </div>
          <div className="grid gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm text-theme-blue w-14">Fill</span>
              <div className="flex flex-wrap gap-1">
                {colorHistory.map((color) => (
                  <button
                    key={`fill-${color}`}
                    type="button"
                    className="w-3.75 h-3.75 rounded-sm border border-theme-gray"
                    style={{ backgroundColor: color }}
                    onClick={() => handleColorHistorySelect(color)}
                    title={`Apply ${color} to ${recentTarget}`}
                  />
                ))}
              </div>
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
    </div>
  );
}
