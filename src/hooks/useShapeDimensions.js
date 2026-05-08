import { useState, useEffect } from "react";
import { PIXELS_PER_INCH } from "../utils/constants.js";

/**
 * Custom hook for managing shape dimensions
 * @param {object} selectedShape - Currently selected shape
 * @param {function} onUpdateShape - Callback to update shape properties
 * @returns {object} Dimension state and handlers
 */
export function useShapeDimensions(selectedShape, onUpdateShape) {
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [radius, setRadius] = useState("");

  // Update local state when selected shape changes
  useEffect(() => {
    if (selectedShape) {
      if (selectedShape.radius !== undefined) {
        setRadius((selectedShape.radius / PIXELS_PER_INCH).toFixed(2));
      }
      if (selectedShape.width !== undefined) {
        setWidth((selectedShape.width / PIXELS_PER_INCH).toFixed(2));
      }
      if (selectedShape.height !== undefined) {
        setHeight((selectedShape.height / PIXELS_PER_INCH).toFixed(2));
      }
    }
  }, [selectedShape]);

  const handleWidthChange = (e) => {
    if (!selectedShape) return;
    const inches = parseFloat(e.target.value);
    setWidth(e.target.value);
    if (!isNaN(inches) && inches > 0) {
      onUpdateShape(selectedShape.id, { width: inches * PIXELS_PER_INCH });
    }
  };

  const handleHeightChange = (e) => {
    if (!selectedShape) return;
    const inches = parseFloat(e.target.value);
    setHeight(e.target.value);
    if (!isNaN(inches) && inches > 0) {
      onUpdateShape(selectedShape.id, { height: inches * PIXELS_PER_INCH });
    }
  };

  const handleRadiusChange = (e) => {
    if (!selectedShape) return;
    const inches = parseFloat(e.target.value);
    setRadius(e.target.value);
    if (!isNaN(inches) && inches > 0) {
      onUpdateShape(selectedShape.id, { radius: inches * PIXELS_PER_INCH });
    }
  };

  return {
    width,
    height,
    radius,
    handleWidthChange,
    handleHeightChange,
    handleRadiusChange,
  };
}
