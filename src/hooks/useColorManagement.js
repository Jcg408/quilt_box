import { useState, useEffect, useRef } from "react";
import { PIXELS_PER_INCH } from "../utils/constants.js";

/**
 * Custom hook for managing color pickers and color history
 * @param {object} selectedShape - Currently selected shape
 * @param {function} onUpdateShape - Callback to update shape properties
 * @returns {object} Color state and handlers
 */
export function useColorManagement(selectedShape, onUpdateShape) {
  const [fillColor, setFillColor] = useState("#ffffff");
  const [strokeColor, setStrokeColor] = useState("#0c4d70");
  const [strokeWidth, setStrokeWidth] = useState(1);
  const [colorHistory, setColorHistory] = useState(() => {
    const saved = localStorage.getItem("quiltbox-color-history");
    return saved ? JSON.parse(saved) : [];
  });
  const [showFillPicker, setShowFillPicker] = useState(false);
  const [showStrokePicker, setShowStrokePicker] = useState(false);

  const fillPickerRef = useRef(null);
  const strokePickerRef = useRef(null);

  // Update local state when selected shape changes
  useEffect(() => {
    if (selectedShape) {
      setFillColor(
        selectedShape.fill === "transparent" ? "#ffffff" : selectedShape.fill,
      );
      setStrokeColor(selectedShape.stroke || "#0c4d70");
      setStrokeWidth(selectedShape.strokeWidth || 1);
    }
  }, [selectedShape]);

  // Clean up old localStorage key (one-time migration)
  useEffect(() => {
    localStorage.removeItem("quiltbox-saved-colors");
  }, []);

  // Click outside to close color pickers
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        fillPickerRef.current &&
        !fillPickerRef.current.contains(event.target)
      ) {
        setShowFillPicker(false);
      }
      if (
        strokePickerRef.current &&
        !strokePickerRef.current.contains(event.target)
      ) {
        setShowStrokePicker(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const addToColorHistory = (color) => {
    if (color === "transparent" || color === colorHistory[0]) return;

    const newHistory = [
      color,
      ...colorHistory.filter((c) => c !== color),
    ].slice(0, 12);
    setColorHistory(newHistory);
    localStorage.setItem("quiltbox-color-history", JSON.stringify(newHistory));
  };

  const handleFillColorChange = (color) => {
    if (!selectedShape) return;
    setFillColor(color);
    onUpdateShape(selectedShape.id, { fill: color });
    addToColorHistory(color);
  };

  const handleFillColorTextChange = (e) => {
    const color = e.target.value;
    if (/^#[0-9A-F]{6}$/i.test(color)) {
      handleFillColorChange(color);
    } else {
      setFillColor(color);
    }
  };

  const handleStrokeColorChange = (color) => {
    if (!selectedShape) return;
    setStrokeColor(color);
    onUpdateShape(selectedShape.id, { stroke: color });
    addToColorHistory(color);
  };

  const handleStrokeColorTextChange = (e) => {
    const color = e.target.value;
    if (/^#[0-9A-F]{6}$/i.test(color)) {
      handleStrokeColorChange(color);
    } else {
      setStrokeColor(color);
    }
  };

  const handleStrokeWidthChange = (e) => {
    if (!selectedShape) return;
    const value = parseFloat(e.target.value);
    if (!isNaN(value) && value >= 0 && value <= 10) {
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
    onUpdateShape(selectedShape.id, { fill: strokeColor });
    addToColorHistory(strokeColor);
  };

  const applyHistoryColor = (color, isFill) => {
    if (!selectedShape) return;
    if (isFill) {
      setFillColor(color);
      onUpdateShape(selectedShape.id, { fill: color });
    } else {
      setStrokeColor(color);
      onUpdateShape(selectedShape.id, { stroke: color });
    }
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
  };
}
