import { useEffect, useRef, useState } from "react";

/**
 * Custom hook for managing color pickers and color history
 * @param {object} selectedShape - Currently selected shape
 * @param {function} onUpdateShape - Callback to update shape properties
 * @returns {object} Color state and handlers
 */
export function useColorManagement(selectedShape, onUpdateShape) {
  const [fillColor, setFillColor] = useState("");
  const [strokeColor, setStrokeColor] = useState("");
  const [strokeWidth, setStrokeWidth] = useState(1);
  const [colorHistory, setColorHistory] = useState(() => {
    const saved = localStorage.getItem("quiltbox-color-history");
    return saved ? JSON.parse(saved) : [];
  });
  const [showFillPicker, setShowFillPicker] = useState(false);
  const [showStrokePicker, setShowStrokePicker] = useState(false);

  const fillPickerRef = useRef(null);
  const strokePickerRef = useRef(null);
  const pendingFillColorRef = useRef(null);
  const pendingStrokeColorRef = useRef(null);

  const commitFillHistory = (color) => {
    if (color === "transparent") return;

    setColorHistory((currentHistory) => {
      if (color === currentHistory[0]) return currentHistory;

      const nextHistory = [color, ...currentHistory.filter((c) => c !== color)].slice(0, 12);
      localStorage.setItem("quiltbox-color-history", JSON.stringify(nextHistory));
      return nextHistory;
    });
  };

  const commitStrokeHistory = (color) => {
    if (color === "transparent") return;

    setColorHistory((currentHistory) => {
      if (color === currentHistory[0]) return currentHistory;

      const nextHistory = [color, ...currentHistory.filter((c) => c !== color)].slice(0, 12);
      localStorage.setItem("quiltbox-color-history", JSON.stringify(nextHistory));
      return nextHistory;
    });
  };

  const commitPendingFillHistory = () => {
    const pending = pendingFillColorRef.current;
    if (pending) {
      commitFillHistory(pending);
      pendingFillColorRef.current = null;
    }
  };

  const commitPendingStrokeHistory = () => {
    const pending = pendingStrokeColorRef.current;
    if (pending) {
      commitStrokeHistory(pending);
      pendingStrokeColorRef.current = null;
    }
  };

  useEffect(() => {
    if (!selectedShape) return;

    setFillColor(
      selectedShape.fill === "transparent" || selectedShape.fill === "#ffffff"
        ? ""
        : selectedShape.fill || "",
    );
    setStrokeColor(
      selectedShape.stroke === "transparent" || selectedShape.stroke === "#0c4d70"
        ? ""
        : selectedShape.stroke || "",
    );
    setStrokeWidth(selectedShape.strokeWidth || 1);
  }, [selectedShape]);

  useEffect(() => {
    localStorage.removeItem("quiltbox-saved-colors");
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (fillPickerRef.current && !fillPickerRef.current.contains(event.target)) {
        setShowFillPicker(false);
      }
      if (strokePickerRef.current && !strokePickerRef.current.contains(event.target)) {
        setShowStrokePicker(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!showFillPicker) {
      commitPendingFillHistory();
    }
  }, [showFillPicker]);

  useEffect(() => {
    if (!showStrokePicker) {
      commitPendingStrokeHistory();
    }
  }, [showStrokePicker]);

  useEffect(() => {
    return () => {
      commitPendingFillHistory();
      commitPendingStrokeHistory();
    };
  }, []);

  const addToColorHistory = (color) => {
    if (color === "transparent" || color === colorHistory[0]) return;

    const newHistory = [color, ...colorHistory.filter((c) => c !== color)].slice(0, 12);
    setColorHistory(newHistory);
    localStorage.setItem("quiltbox-color-history", JSON.stringify(newHistory));
  };

  const handleFillColorChange = (color) => {
    if (!selectedShape) return;
    setFillColor(color);
    onUpdateShape(selectedShape.id, {
      fillType: "color",
      fill: color,
      fillImageUrl: null,
    });
    pendingFillColorRef.current = color;
  };

  const handleFillColorTextChange = (event) => {
    const color = event.target.value;
    setFillColor(color);
    if (/^#[0-9A-F]{6}$/i.test(color)) {
      onUpdateShape(selectedShape.id, {
        fillType: "color",
        fill: color,
        fillImageUrl: null,
      });
      pendingFillColorRef.current = color;
    }
  };

  const handleStrokeColorChange = (color) => {
    if (!selectedShape) return;
    setStrokeColor(color);
    onUpdateShape(selectedShape.id, { stroke: color });
    pendingStrokeColorRef.current = color;
  };

  const handleStrokeColorTextChange = (event) => {
    const color = event.target.value;
    if (/^#[0-9A-F]{6}$/i.test(color)) {
      handleStrokeColorChange(color);
    } else {
      setStrokeColor(color);
    }
  };

  const handleStrokeWidthChange = (event) => {
    if (!selectedShape) return;
    const value = parseFloat(event.target.value);
    if (!Number.isNaN(value) && value >= 0 && value <= 10) {
      setStrokeWidth(value);
      onUpdateShape(selectedShape.id, { strokeWidth: value });
    }
  };

  const copyFillToStroke = () => {
    if (!selectedShape) return;
    setStrokeColor(fillColor);
    onUpdateShape(selectedShape.id, { stroke: fillColor });
    addToColorHistory(fillColor);
  };

  const copyStrokeToFill = () => {
    if (!selectedShape) return;
    setFillColor(strokeColor);
    onUpdateShape(selectedShape.id, {
      fillType: "color",
      fill: strokeColor,
      fillImageUrl: null,
    });
    addToColorHistory(strokeColor);
  };

  const applyHistoryColor = (color, isFill) => {
    if (!selectedShape) return;
    if (isFill) {
      setFillColor(color);
      onUpdateShape(selectedShape.id, {
        fillType: "color",
        fill: color,
        fillImageUrl: null,
      });
    } else {
      setStrokeColor(color);
      onUpdateShape(selectedShape.id, { stroke: color });
    }
  };

  const clearColorHistory = () => {
    setColorHistory([]);
    localStorage.removeItem("quiltbox-color-history");
    pendingFillColorRef.current = null;
    pendingStrokeColorRef.current = null;
  };

  return {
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
    clearColorHistory,
  };
}
