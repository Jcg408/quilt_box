import { useCallback, useEffect, useRef, useState } from "react";
import { useImportImages } from "./useImportImages.js";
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
  const [cellFillColor, setCellFillColor] = useState(cellFillValue?.color || "#9fbcd69c");
  const [backgroundColor, setBackgroundColor] = useState(backgroundFillValue?.color || "#ffffff");
  const [colorHistory, setColorHistory] = useState(() => loadColorHistory());
  const [recentTarget, setRecentTarget] = useState("cell");

  const { swatches, loading: swatchesLoading, error: swatchesError } = useImportImages(true);

  const backgroundFillPickerRef = useRef(null);
  const cellFillPickerRef = useRef(null);

  useEffect(() => {
    if (cellFillType === "color") {
      setCellFillColor(cellFillValue?.color || "#9fbcd69c");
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

  const normalizeColor = useCallback((value) => value?.trim().toLowerCase(), []);

  const addToColorHistory = useCallback(
    (color) => {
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
    },
    [normalizeColor],
  );

  const handleCellFillColorChange = useCallback(
    (color) => {
      setCellFillColor(color);
      onUpdateBoardAppearance("cellFillValue", { color });
    },
    [onUpdateBoardAppearance],
  );

  const handleCellFillColorTextChange = useCallback(
    (event) => {
      const color = event.target.value;
      setCellFillColor(color);
      if (/^#[0-9A-F]{6}$/i.test(color)) {
        onUpdateBoardAppearance("cellFillValue", { color });
      }
    },
    [onUpdateBoardAppearance],
  );

  const handleBackgroundFillColorChange = useCallback(
    (color) => {
      setBackgroundColor(color);
      onUpdateBoardAppearance("backgroundFillValue", { color });
    },
    [onUpdateBoardAppearance],
  );

  const handleBackgroundFillColorTextChange = useCallback(
    (event) => {
      const color = event.target.value;
      setBackgroundColor(color);
      if (/^#[0-9A-F]{6}$/i.test(color)) {
        onUpdateBoardAppearance("backgroundFillValue", { color });
      }
    },
    [onUpdateBoardAppearance],
  );

  const handleBackgroundFillTypeChange = useCallback(
    (type) => {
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
    },
    [backgroundFillValue, onUpdateBoardAppearance],
  );

  const handleCellFabricChange = useCallback(
    (event) => {
      onUpdateBoardAppearance("cellFillValue", {
        url: event.target.value || null,
      });
    },
    [onUpdateBoardAppearance],
  );

  const handleBackgroundFabricChange = useCallback(
    (event) => {
      onUpdateBoardAppearance("backgroundFillValue", {
        url: event.target.value || null,
      });
    },
    [onUpdateBoardAppearance],
  );

  const handleCellFillTypeChange = useCallback(
    (type) => {
      onUpdateBoardAppearance("cellFillType", type);

      if (type === "color") {
        onUpdateBoardAppearance("cellFillValue", {
          ...cellFillValue,
          color: cellFillValue?.color || "#9fbcd69c",
        });
      } else {
        onUpdateBoardAppearance("cellFillValue", {
          ...cellFillValue,
          url: cellFillValue?.url || "",
        });
      }
    },
    [cellFillValue, onUpdateBoardAppearance],
  );

  const clearColorHistoryHandler = useCallback(() => {
    setColorHistory([]);
    clearStoredColorHistory();
  }, []);

  const handleColorHistorySelect = useCallback(
    (color) => {
      onApplyRecentColor?.(color, recentTarget);
    },
    [onApplyRecentColor, recentTarget],
  );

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
    handleBackgroundFabricChange,
    handleCellFillTypeChange,
    addToColorHistory,
    clearColorHistory: clearColorHistoryHandler,
    handleColorHistorySelect,
  };
}
