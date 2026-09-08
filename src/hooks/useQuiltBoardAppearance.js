import { useState } from "react";
import { MIN_ZOOM_INCHES, MAX_ZOOM_INCHES, zoomValueByDirection } from "../utils/zoomHelpers.js";

export function useQuiltBoardAppearance() {
  const [cellSizeInches, setCellSizeInches] = useState(4.0);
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
    color: "#9fbcd69c",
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
      setBackgroundFillType(value === "color" ? "color" : "color");
      setBackgroundFillValue((current) => ({
        color: current.color || "#ffffff",
      }));
    }

    if (field === "backgroundFillValue") {
      setBackgroundFillValue(value);
    }

    if (field === "cellFillType") {
      setCellFillType(value);
      if (value === "color") {
        setCellFillValue((current) => ({
          color: current.color || "#9fbcd69c",
        }));
      }
    }

    if (field === "cellFillValue") {
      setCellFillValue(value);
    }
  };

  const onZoomIn = () => {
    setCellSizeInches((current) =>
      zoomValueByDirection(current, 1, MIN_ZOOM_INCHES, MAX_ZOOM_INCHES),
    );
  };

  const onZoomOut = () => {
    setCellSizeInches((current) =>
      zoomValueByDirection(current, -1, MIN_ZOOM_INCHES, MAX_ZOOM_INCHES),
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
