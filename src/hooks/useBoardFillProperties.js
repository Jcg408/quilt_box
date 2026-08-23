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

  const addToColorHistory = useCallback((color) => {
    if (!color || color === "transparent") return;

    setColorHistory((current) => {
      if (current[0] === color) return current;
      const next = [color, ...current.filter((c) => c !== color)].slice(0, 12);
      saveColorHistory(next);
      return next;
    });
  }, []);

  const handleCellFillColorChange = useCallback(
    (color) => {
      setCellFillColor(color);
      onUpdateBoardAppearance("cellFillValue", { color });
      addToColorHistory(color);
    },
    [addToColorHistory, onUpdateBoardAppearance],
  );

  const handleCellFillColorTextChange = useCallback(
    (event) => {
      const color = event.target.value;
      setCellFillColor(color);
      if (/^#[0-9A-F]{6}$/i.test(color)) {
        onUpdateBoardAppearance("cellFillValue", { color });
        addToColorHistory(color);
      }
    },
    [addToColorHistory, onUpdateBoardAppearance],
  );

  const handleBackgroundFillColorChange = useCallback(
    (color) => {
      setBackgroundColor(color);
      onUpdateBoardAppearance("backgroundFillValue", { color });
      addToColorHistory(color);
    },
    [addToColorHistory, onUpdateBoardAppearance],
  );

  const handleBackgroundFillColorTextChange = useCallback(
    (event) => {
      const color = event.target.value;
      setBackgroundColor(color);
      if (/^#[0-9A-F]{6}$/i.test(color)) {
        onUpdateBoardAppearance("backgroundFillValue", { color });
        addToColorHistory(color);
      }
    },
    [addToColorHistory, onUpdateBoardAppearance],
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
          color: cellFillValue?.color || "#f4f4f4",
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
    clearColorHistory: clearColorHistoryHandler,
    handleColorHistorySelect,
  };
}
