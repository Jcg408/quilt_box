import { useState, useEffect } from "react";
import { getShapeDimensions, getShapeOriginalDimensions } from "../utils/shapeHelpers.js";

export function useShapeDimensionInput(selectedShape, updateShapeById) {
  const [inputValues, setInputValues] = useState({});
  const [isEditing, setIsEditing] = useState(false);

  const current = selectedShape ? getShapeDimensions(selectedShape) : {};
  const original = selectedShape ? getShapeOriginalDimensions(selectedShape) : {};

  // Reset editing state only when the selected shape ID changes,
  // not when the shape object reference changes (which happens on data updates)
  useEffect(() => {
    setIsEditing(false);
    setInputValues({});
  }, [selectedShape?.id]);

  const handleInputChange = (key, value) => {
    setInputValues((prev) => ({
      ...prev,
      [key]: value === "" ? "" : parseFloat(value),
    }));
  };

  const applyDimensions = () => {
    if (!selectedShape) return;
    
    const updatedShape = { ...selectedShape };
    
    // Calculate new scale values based on ORIGINAL dimensions as baseline
    // This ensures consistency regardless of current scale state
    if (inputValues.width !== undefined && inputValues.width > 0) {
      updatedShape.scaleX = inputValues.width / original.width;
    }
    if (inputValues.height !== undefined && inputValues.height > 0) {
      updatedShape.scaleY = inputValues.height / original.height;
    }
    if (inputValues.sideLength !== undefined && inputValues.sideLength > 0) {
      const scale = inputValues.sideLength / original.sideLength;
      updatedShape.scaleX = scale;
      updatedShape.scaleY = scale;
    }
    if (inputValues.radius !== undefined && inputValues.radius > 0) {
      const scale = inputValues.radius / original.radius;
      updatedShape.scaleX = scale;
      updatedShape.scaleY = scale;
    }

    updateShapeById(selectedShape.id, updatedShape);
    setIsEditing(false);
    setInputValues({});
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setInputValues({});
  };

  const resetToOriginal = () => {
    if (!selectedShape) return;
    
    const updatedShape = { ...selectedShape };
    // Reset scale to 1 to return to original dimensions
    updatedShape.scaleX = 1;
    updatedShape.scaleY = 1;
    
    updateShapeById(selectedShape.id, updatedShape);
    setIsEditing(false);
    setInputValues({});
  };

  return {
    inputValues,
    isEditing,
    setIsEditing,
    handleInputChange,
    applyDimensions,
    cancelEdit,
    resetToOriginal,
    current,
    original,
  };
}
