import { useState } from "react";
import {
  PIXELS_PER_INCH,
  MIN_CANVAS_SIZE,
  MAX_CANVAS_SIZE,
  DEFAULT_CANVAS_SIZE,
} from "../utils/constants.js";
import { cycleGridMode as cycleGridModeHelper } from "../utils/gridHelpers.js";

export function useCanvasState() {
  const [canvasWidth, setCanvasWidth] = useState(
    DEFAULT_CANVAS_SIZE * PIXELS_PER_INCH,
  );
  const [canvasHeight, setCanvasHeight] = useState(
    DEFAULT_CANVAS_SIZE * PIXELS_PER_INCH,
  );
  const [gridMode, setGridMode] = useState("full");
  const [snapToGrid, setSnapToGrid] = useState(false);
  const [showCenterGuides, setShowCenterGuides] = useState(false);

  const handleWidthChange = (e) => {
    const inches = parseFloat(e.target.value) || DEFAULT_CANVAS_SIZE;
    const clampedInches = Math.max(
      MIN_CANVAS_SIZE,
      Math.min(MAX_CANVAS_SIZE, inches),
    );
    setCanvasWidth(clampedInches * PIXELS_PER_INCH);
  };

  const handleHeightChange = (e) => {
    const inches = parseFloat(e.target.value) || DEFAULT_CANVAS_SIZE;
    const clampedInches = Math.max(
      MIN_CANVAS_SIZE,
      Math.min(MAX_CANVAS_SIZE, inches),
    );
    setCanvasHeight(clampedInches * PIXELS_PER_INCH);
  };

  const cycleGridMode = () => {
    setGridMode((current) => cycleGridModeHelper(current));
  };

  const toggleSnapToGrid = () => {
    setSnapToGrid((current) => !current);
  };

  const toggleCenterGuides = () => {
    setShowCenterGuides((current) => !current);
  };

  return {
    canvasWidth,
    canvasHeight,
    gridMode,
    snapToGrid,
    showCenterGuides,
    handleWidthChange,
    handleHeightChange,
    cycleGridMode,
    toggleSnapToGrid,
    toggleCenterGuides,
    setCanvasWidth,
    setCanvasHeight,
    setGridMode,
    setSnapToGrid,
    setShowCenterGuides,
  };
}
