import HexColorField from "../ui/HexColorField.jsx";
import { useBoardFillProperties } from "../../hooks/useBoardFillProperties.js";

const normalizeFillType = (value, fallback = "color") => {
  if (typeof value !== "string") {
    return fallback;
  }

  const normalized = value.trim().toLowerCase();
  return normalized === "image" || normalized === "color" ? normalized : fallback;
};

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
  const normalizedCellFillType = normalizeFillType(cellFillType, "color");
  const normalizedBackgroundFillType = normalizeFillType(backgroundFillType, "color");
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
    handleBackgroundFillColorChange,
    addToColorHistory,
    handleBackgroundFillTypeChange,
    handleCellFabricChange,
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
    <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-100 p-4 text-sm text-theme-blue">
      <div className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em]">
        Cell Color & Fabric Fill
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={`btn-fill-type ${normalizedCellFillType === "color" ? "active" : ""}`}
          onClick={() => handleCellFillTypeChange("color")}
        >
          Color Fill
        </button>
        <button
          type="button"
          className={`btn-fill-type ${normalizedCellFillType === "image" ? "active" : ""}`}
          onClick={() => handleCellFillTypeChange("image")}
        >
          Fabric Fill
        </button>
      </div>
      <div className="pt-3">
        <button
          type="button"
          className="inline-flex items-center rounded-sm bg-theme-blue px-3 py-1 text-xs font-semibold text-white hover:bg-theme-medium-blue disabled:opacity-50"
          onClick={() => {
            if (normalizedCellFillType === "color") {
              addToColorHistory(cellFillColor);
            }
            onApplySelectedCellFill?.();
          }}
          disabled={!selectedCellRange}
        >
          Apply Fill
        </button>
      </div>
      {normalizedCellFillType === "color" ? (
        <div className="space-y-3">
          <div className="relative flex flex-wrap items-center gap-3">
            <div className="text-xs font-medium text-theme-blue">Click to open palette</div>
            <HexColorField
              value={cellFillColor}
              onChange={handleCellFillColorChange}
              showPicker={showCellFillPicker}
              setShowPicker={setShowCellFillPicker}
              pickerRef={cellFillPickerRef}
              placeholder="Enter hex code"
              swatchTitle="Click to open color picker"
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
          className={`btn-fill-type ${normalizedBackgroundFillType === "color" ? "active" : ""}`}
          onClick={() => handleBackgroundFillTypeChange("color")}
        >
          Color
        </button>
      </div>
      <div className="space-y-3">
        <div className="text-xs font-medium text-theme-blue">Click to open palette</div>
        <div className="relative flex flex-wrap items-center gap-3">
          <HexColorField
            value={backgroundColor}
            onChange={handleBackgroundFillColorChange}
            showPicker={showBackgroundFillPicker}
            setShowPicker={setShowBackgroundFillPicker}
            pickerRef={backgroundFillPickerRef}
            placeholder="Enter hex code"
            swatchTitle="Click to open color picker"
          />
        </div>
      </div>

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
                className="flex py-1 px-2 rounded-sm text-xs font-semibold text-white bg-theme-blue hover:bg-theme-mediium-blue"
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
