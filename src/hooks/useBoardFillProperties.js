import { useEffect, useRef, useState } from "react";
import { useSwatchImport } from "./useSwatchImport.js";
import {
  loadColorHistory,
  saveColorHistory,
  clearColorHistory as clearStoredColorHistory,
} from "../utils/colorHistory.js";

export function useBoardFillProperties({
  cellFillType,
  cellFillValue,
  backgroundFillType,
  backgroundFillValue,
  onUpdateBoardAppearance,
  onApplyRecentColor,
}) {
  const [showBackgroundFillPicker, setShowBackgroundFillPicker] = useState(false);
  const [showCellFillPicker, setShowCellFillPicker] = useState(false);
  const [cellFillColor, setCellFillColor] = useState(cellFillValue?.color || "#a6b9ca");
  const [backgroundColor, setBackgroundColor] = useState(backgroundFillValue?.color || "#ffffff");
  const [colorHistory, setColorHistory] = useState(() => loadColorHistory());
  const [recentTarget, setRecentTarget] = useState("cell");

  const { swatches, loading: swatchesLoading, error: swatchesError } = useSwatchImport(true);

  const backgroundFillPickerRef = useRef(null);
  const cellFillPickerRef = useRef(null);

  useEffect(() => {
    if (cellFillType === "color") {
      setCellFillColor(cellFillValue?.color || "#a6b9ca");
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
      if (cellFillPickerRef.current && !cellFillPickerRef.current.contains(event.target)) {
        setShowCellFillPicker(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const normalizeColor = (value) => value?.trim().toLowerCase();

  const addToColorHistory = (color) => {
    const normalizedColor = normalizeColor(color);
    if (!normalizedColor || normalizedColor === "transparent") return;

    setColorHistory((current) => {
      if (current.some((item) => normalizeColor(item) === normalizedColor)) {
        return current;
      }

      const next = [
        normalizedColor,
        ...current.filter((c) => normalizeColor(c) !== normalizedColor),
      ].slice(0, 7);
      saveColorHistory(next);
      return next;
    });
  };

  const handleCellFillColorChange = (color) => {
    setCellFillColor(color);
    onUpdateBoardAppearance("cellFillValue", { color });
  };

  const handleCellFillColorTextChange = (event) => {
    const color = event.target.value;
    setCellFillColor(color);
    if (/^#[0-9A-F]{6}$/i.test(color)) {
      onUpdateBoardAppearance("cellFillValue", { color });
    }
  };

  const handleBackgroundFillColorChange = (color) => {
    setBackgroundColor(color);
    onUpdateBoardAppearance("backgroundFillValue", { color });
  };

  const handleBackgroundFillColorTextChange = (event) => {
    const color = event.target.value;
    setBackgroundColor(color);
    if (/^#[0-9A-F]{6}$/i.test(color)) {
      onUpdateBoardAppearance("backgroundFillValue", { color });
    }
  };

  const handleBackgroundFillTypeChange = (type) => {
    onUpdateBoardAppearance("backgroundFillType", type === "color" ? "color" : "color");
    onUpdateBoardAppearance("backgroundFillValue", {
      ...backgroundFillValue,
      color: backgroundFillValue?.color || "#ffffff",
    });
  };

  const handleCellFabricChange = (event) => {
    onUpdateBoardAppearance("cellFillValue", {
      url: event.target.value || null,
    });
  };

  const handleCellFillTypeChange = (type) => {
    onUpdateBoardAppearance("cellFillType", type);

    if (type === "color") {
      onUpdateBoardAppearance("cellFillValue", {
        ...cellFillValue,
        color: cellFillValue?.color || "#a6b9ca",
      });
    } else {
      onUpdateBoardAppearance("cellFillValue", {
        ...cellFillValue,
        url: cellFillValue?.url || "",
      });
    }
  };

  const clearColorHistoryHandler = () => {
    setColorHistory([]);
    clearStoredColorHistory();
  };

  const handleColorHistorySelect = (color) => {
    onApplyRecentColor?.(color, recentTarget);
  };

  return {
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
    handleBackgroundFillTypeChange,
    handleCellFabricChange,
    handleCellFillTypeChange,
    addToColorHistory,
    clearColorHistory: clearColorHistoryHandler,
    handleColorHistorySelect,
  };
}
