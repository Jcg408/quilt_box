import { useState } from "react";
import { clamp } from "../utils/quiltEditorUtils.js";

const ZOOM_STEP_INCHES = 0.25;
const MIN_CELL_SIZE_INCHES = 0.5;
const MAX_CELL_SIZE_INCHES = 12;

export function useQuiltBoardAppearance() {
  const [cellSizeInches, setCellSizeInches] = useState(4.0);
  const [bindingWidthInches, setBindingWidthInches] = useState(0.0);
  const [bindingFillType, setBindingFillType] = useState("color");
  const [bindingFillValue, setBindingFillValue] = useState({
    color: "#000000",
  });
  const [backgroundFillType, setBackgroundFillType] = useState("color");
  const [backgroundFillValue, setBackgroundFillValue] = useState({
    color: "#ffffff",
  });
  const [cellFillType, setCellFillType] = useState("color");
  const [cellFillValue, setCellFillValue] = useState({
    color: "#f4f4f4",
  });
  const [gridMode, setGridMode] = useState("full");
  const [showCenterGuides, setShowCenterGuides] = useState(false);

  const onUpdateBoardAppearance = (field, value) => {
    if (field === "bindingFillType") {
      setBindingFillType(value);
      if (value === "color") {
        setBindingFillValue((current) => ({
          color: current.color || "#000000",
        }));
      }
    }

    if (field === "bindingFillValue") {
      setBindingFillValue(value);
    }

    if (field === "backgroundFillType") {
      setBackgroundFillType(value);
      if (value === "color") {
        setBackgroundFillValue((current) => ({
          color: current.color || "#ffffff",
        }));
      }
    }

    if (field === "backgroundFillValue") {
      setBackgroundFillValue(value);
    }

    if (field === "cellFillType") {
      setCellFillType(value);
      if (value === "color") {
        setCellFillValue((current) => ({
          color: current.color || "#f4f4f4",
        }));
      }
    }

    if (field === "cellFillValue") {
      setCellFillValue(value);
    }
  };

  const onZoomIn = () => {
    setCellSizeInches((current) =>
      clamp(current + ZOOM_STEP_INCHES, MIN_CELL_SIZE_INCHES, MAX_CELL_SIZE_INCHES),
    );
  };

  const onZoomOut = () => {
    setCellSizeInches((current) =>
      clamp(current - ZOOM_STEP_INCHES, MIN_CELL_SIZE_INCHES, MAX_CELL_SIZE_INCHES),
    );
  };

  const onToggleGridMode = () => {
    setGridMode((current) => {
      if (current === "full") return "dots";
      if (current === "dots") return "off";
      return "full";
    });
  };

  const onToggleShowCenterGuides = () => {
    setShowCenterGuides((current) => !current);
  };

  return {
    cellSizeInches,
    bindingWidthInches,
    bindingFillType,
    bindingFillValue,
    backgroundFillType,
    backgroundFillValue,
    cellFillType,
    cellFillValue,
    gridMode,
    showCenterGuides,
    onUpdateBoardAppearance,
    onZoomIn,
    onZoomOut,
    onToggleGridMode,
    onToggleShowCenterGuides,
  };
}
