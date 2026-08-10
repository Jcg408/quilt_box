import { useState } from "react";
import { useCanvasState } from "./useCanvasState.js";

const BOARD_MIN_SIZE = 24;
const BOARD_MAX_SIZE = 120;
const DEFAULT_BOARD_SIZE = 48;

export function useQuiltBoardEditor(stageRef) {
  const [board, setBoard] = useState({
    id: null,
    name: "Untitled Quilt",
    bindingWidth: 2,
    backgroundFill: "#f8fafc",
    placedBlocks: [],
  });

  const [boardWidthInches, setBoardWidthInches] = useState(DEFAULT_BOARD_SIZE);
  const [boardHeightInches, setBoardHeightInches] =
    useState(DEFAULT_BOARD_SIZE);
  const [gridMode, setGridMode] = useState("full");
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [showCenterGuides, setShowCenterGuides] = useState(false);

  const handleWidthChange = (e) => {
    const inches = parseFloat(e.target.value) || DEFAULT_BOARD_SIZE;
    const clamped = Math.max(BOARD_MIN_SIZE, Math.min(BOARD_MAX_SIZE, inches));
    setBoardWidthInches(clamped);
  };

  const handleHeightChange = (e) => {
    const inches = parseFloat(e.target.value) || DEFAULT_BOARD_SIZE;
    const clamped = Math.max(BOARD_MIN_SIZE, Math.min(BOARD_MAX_SIZE, inches));
    setBoardHeightInches(clamped);
  };

  const cycleGridMode = () => {
    const nextMode =
      gridMode === "full" ? "dots" : gridMode === "dots" ? "off" : "full";
    setGridMode(nextMode);
  };

  const toggleSnapToGrid = () => {
    setSnapToGrid((current) => !current);
  };

  const toggleCenterGuides = () => {
    setShowCenterGuides((current) => !current);
  };

  return {
    board,
    boardWidthInches,
    boardHeightInches,
    minBoardSize: BOARD_MIN_SIZE,
    maxBoardSize: BOARD_MAX_SIZE,
    gridMode,
    snapToGrid,
    showCenterGuides,
    handleWidthChange,
    handleHeightChange,
    cycleGridMode,
    toggleSnapToGrid,
    toggleCenterGuides,
    setBoard,
  };
}
