import { useState } from "react";
import { getShapeDimensions, getShapeOriginalDimensions } from "../utils/shapeHelpers.js";

export function useShapeDimensionInput(selectedShape, updateShapeById) {
  const [inputValues, setInputValues] = useState({});
  const [isEditing, setIsEditing] = useState(false);

  const current = selectedShape ? getShapeDimensions(selectedShape) : {};
  const original = selectedShape ? getShapeOriginalDimensions(selectedShape) : {};

  const handleInputChange = (key, value) => {
    setInputValues((prev) => ({
      ...prev,
      [key]: value === "" ? "" : parseFloat(value),
    }));
  };

  const applyDimensions = () => {
    if (!selectedShape) return;
    
    const updatedShape = { ...selectedShape };
    
    if (inputValues.width !== undefined && inputValues.width > 0) {
      updatedShape.scaleX = (updatedShape.scaleX || 1) * (inputValues.width / current.width);
    }
    if (inputValues.height !== undefined && inputValues.height > 0) {
      updatedShape.scaleY = (updatedShape.scaleY || 1) * (inputValues.height / current.height);
    }
    if (inputValues.sideLength !== undefined && inputValues.sideLength > 0) {
      const scale = inputValues.sideLength / current.sideLength;
      updatedShape.scaleX = (updatedShape.scaleX || 1) * scale;
      updatedShape.scaleY = (updatedShape.scaleY || 1) * scale;
    }
    if (inputValues.radius !== undefined && inputValues.radius > 0) {
      const scale = inputValues.radius / current.radius;
      updatedShape.scaleX = (updatedShape.scaleX || 1) * scale;
      updatedShape.scaleY = (updatedShape.scaleY || 1) * scale;
    }

    updateShapeById(selectedShape.id, updatedShape);
    setIsEditing(false);
    setInputValues({});
  };

  const cancelEdit = () => {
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
    current,
    original,
  };
}
