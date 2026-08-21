import { useEffect, useRef, useState } from "react";
import { HexColorPicker } from "react-colorful";
import { useImportImages } from "../../hooks/useImportImages.js";

const COLOR_HISTORY_KEY = "quiltbox-color-history";

function loadColorHistory() {
  const saved = window.localStorage.getItem(COLOR_HISTORY_KEY);
  return saved ? JSON.parse(saved) : [];
}

function saveColorHistory(colors) {
  window.localStorage.setItem(COLOR_HISTORY_KEY, JSON.stringify(colors));
}

export default function BoardFillProperties({
  backgroundFillType,
  backgroundFillValue,
  cellFillType,
  cellFillValue,
  onUpdateBoardAppearance,
  onApplyRecentColor,
}) {
  const [showBackgroundFillPicker, setShowBackgroundFillPicker] =
    useState(false);
  const [showCellFillPicker, setShowCellFillPicker] = useState(false);
  const [cellFillColor, setCellFillColor] = useState(
    cellFillValue?.color || "#f4f4f4",
  );
  const [backgroundColor, setBackgroundColor] = useState(
    backgroundFillValue?.color || "#ffffff",
  );
  const [colorHistory, setColorHistory] = useState(() => loadColorHistory());
  const [recentTarget, setRecentTarget] = useState("cell");
  const {
    swatches,
    loading: swatchesLoading,
    error: swatchesError,
  } = useImportImages(true);

  const backgroundFillPickerRef = useRef(null);
  const cellFillPickerRef = useRef(null);

  useEffect(() => {
    if (cellFillType === "color") {
      setCellFillColor(cellFillValue?.color || "#f4f4f4");
    }
    if (backgroundFillType === "color") {
      setBackgroundColor(backgroundFillValue?.color || "#ffffff");
    }
  }, [cellFillType, cellFillValue, backgroundFillType, backgroundFillValue]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleClickOutside = (event) => {
      if (
        backgroundFillPickerRef.current &&
        !backgroundFillPickerRef.current.contains(event.target)
      ) {
        setShowBackgroundFillPicker(false);
      }
      if (
        cellFillPickerRef.current &&
        !cellFillPickerRef.current.contains(event.target)
      ) {
        setShowCellFillPicker(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const addToColorHistory = (color) => {
    if (!color || color === "transparent") return;
    setColorHistory((current) => {
      if (current[0] === color) return current;
      const next = [color, ...current.filter((c) => c !== color)].slice(0, 12);
      saveColorHistory(next);
      return next;
    });
  };

  const handleCellFillColorChange = (color) => {
    setCellFillColor(color);
    onUpdateBoardAppearance("cellFillValue", { color });
    addToColorHistory(color);
  };

  const handleCellFillColorTextChange = (event) => {
    const color = event.target.value;
    setCellFillColor(color);
    if (/^#[0-9A-F]{6}$/i.test(color)) {
      onUpdateBoardAppearance("cellFillValue", { color });
      addToColorHistory(color);
    }
  };

  const handleBackgroundFillColorChange = (color) => {
    setBackgroundColor(color);
    onUpdateBoardAppearance("backgroundFillValue", { color });
    addToColorHistory(color);
  };

  const handleBackgroundFillColorTextChange = (event) => {
    const color = event.target.value;
    setBackgroundColor(color);
    if (/^#[0-9A-F]{6}$/i.test(color)) {
      onUpdateBoardAppearance("backgroundFillValue", { color });
      addToColorHistory(color);
    }
  };

  const handleBackgroundFillTypeChange = (type) => {
    onUpdateBoardAppearance("backgroundFillType", type);

    if (type === "color") {
      onUpdateBoardAppearance("backgroundFillValue", {
        ...backgroundFillValue,
        color: backgroundFillValue?.color || "#ffffff",
      });
    } else {
      onUpdateBoardAppearance("backgroundFillValue", {
        ...backgroundFillValue,
        url: backgroundFillValue?.url || "",
      });
    }
  };

  const handleCellFabricChange = (event) => {
    onUpdateBoardAppearance("cellFillValue", {
      url: event.target.value || null,
    });
  };

  const handleBackgroundFabricChange = (event) => {
    onUpdateBoardAppearance("backgroundFillValue", {
      url: event.target.value || null,
    });
  };

  const handleCellFillTypeChange = (type) => {
    onUpdateBoardAppearance("cellFillType", type);

    if (type === "color") {
      onUpdateBoardAppearance("cellFillValue", {
        ...cellFillValue,
        color: cellFillValue?.color || "#f4f4f4",
      });
    } else {
      onUpdateBoardAppearance("cellFillValue", {
        ...cellFillValue,
        url: cellFillValue?.url || "",
      });
    }
  };

  const clearColorHistory = () => {
    setColorHistory([]);
    saveColorHistory([]);
  };

  const handleColorHistorySelect = (color) => {
    onApplyRecentColor?.(color, recentTarget);
  };

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-theme-blue">
      <div className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em]">
        Cell Fill
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={`btn-fill-type ${cellFillType === "color" ? "active" : ""}`}
          onClick={() => handleCellFillTypeChange("color")}
        >
          Color
        </button>
        <button
          type="button"
          className={`btn-fill-type ${cellFillType === "fabric" ? "active" : ""}`}
          onClick={() => handleCellFillTypeChange("fabric")}
        >
          Fabric
        </button>
      </div>
      {cellFillType === "color" ? (
        <div className="space-y-3">
          <div className="text-xs font-medium text-theme-blue">
            Cell fill color
          </div>
          <div className="relative flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="color-swatch"
              style={{ backgroundColor: cellFillColor }}
              onClick={() => setShowCellFillPicker((current) => !current)}
              title="Click to open color picker"
            />
            {showCellFillPicker && (
              <div
                ref={cellFillPickerRef}
                className="color-picker-popover color-picker-popover--side z-50"
              >
                <HexColorPicker
                  color={cellFillColor}
                  onChange={handleCellFillColorChange}
                />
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
        <div className="space-y-3">
          <div className="text-xs font-medium text-theme-blue">
            Cell fabric swatch
          </div>
          {swatchesLoading ? (
            <p className="text-sm text-slate-600">Loading swatches...</p>
          ) : swatchesError ? (
            <p className="text-sm text-red-600">{swatchesError}</p>
          ) : (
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
          <div className="text-xs font-medium text-theme-blue">
            Fabric Swatch
          </div>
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
            <span className="text-xs text-theme-blue">
              Apply recent color to:
            </span>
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
              <span className="text-xs sm:text-sm text-theme-blue w-14">
                Fill
              </span>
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
