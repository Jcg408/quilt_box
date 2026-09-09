import { useRef, useState } from "react";
import {
  COLOR_PRESETS,
  WIDTH_PRESETS,
  STYLE_PRESETS,
  SAMPLE_MARKS,
  getCanvasCursor,
  createStroke,
  appendPointToStroke,
} from "../utils/freehandPresets";

const MIN_WIDTH = 2;
const MAX_WIDTH = 30;

export function useFreehandCanvas() {
  const [tool, setTool] = useState("pen");
  const [lines, setLines] = useState([]);
  const [history, setHistory] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [strokeColor, setStrokeColor] = useState(COLOR_PRESETS[0].value);
  const [strokeWidth, setStrokeWidth] = useState(WIDTH_PRESETS[1].value);
  const [eraserWidth, setEraserWidth] = useState(WIDTH_PRESETS[1].value);
  const [strokeStyle, setStrokeStyle] = useState(STYLE_PRESETS[0]);
  const isDrawing = useRef(false);

  const activeWidth = tool === "eraser" ? eraserWidth : strokeWidth;

  const updateActiveWidth = (nextValue) => {
    const clampedValue = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, nextValue));

    if (tool === "eraser") {
      setEraserWidth(clampedValue);
      return;
    }

    setStrokeWidth(clampedValue);
  };

  const cloneLines = (items) => items.map((line) => ({ ...line, points: [...line.points] }));

  const commitLines = (nextLines) => {
    setHistory((prevHistory) => [...prevHistory, cloneLines(lines)]);
    setRedoStack([]);
    setLines(nextLines);
  };

  const handleMouseDown = (e) => {
    isDrawing.current = true;

    const stage = e.target.getStage();
    const pos = stage.getPointerPosition();

    if (!pos) return;

    const newLine = createStroke({
      tool,
      strokeColor,
      strokeWidth: activeWidth,
      strokeStyle,
      point: pos,
    });

    commitLines([...lines, newLine]);
  };

  const handleMouseMove = (e) => {
    if (!isDrawing.current) return;

    const stage = e.target.getStage();
    const point = stage.getPointerPosition();

    if (!point) return;

    setLines((prevLines) => {
      if (!prevLines.length) return prevLines;

      const nextLines = [...prevLines];
      const lastStrokeIndex = nextLines.length - 1;
      nextLines[lastStrokeIndex] = appendPointToStroke(nextLines[lastStrokeIndex], point);

      return nextLines;
    });
  };

  const handleMouseUp = () => {
    isDrawing.current = false;
  };

  const addSampleMark = (points, sampleIndex) => {
    const sampleStroke = createStroke({
      tool: "pen",
      strokeColor,
      strokeWidth: activeWidth,
      strokeStyle,
      point: {
        x: points[0],
        y: points[1],
      },
    });

    sampleStroke.points = points;
    commitLines([...lines, sampleStroke]);
  };

  const handleUndo = () => {
    if (!history.length) return;

    const previousLines = history[history.length - 1];
    setRedoStack((prevRedoStack) => [...prevRedoStack, cloneLines(lines)]);
    setHistory((prevHistory) => prevHistory.slice(0, -1));
    setLines(cloneLines(previousLines));
  };

  const handleRedo = () => {
    if (!redoStack.length) return;

    const restoredLines = redoStack[redoStack.length - 1];
    setHistory((prevHistory) => [...prevHistory, cloneLines(lines)]);
    setRedoStack((prevRedoStack) => prevRedoStack.slice(0, -1));
    setLines(cloneLines(restoredLines));
  };

  const handleClearCanvas = () => {
    if (!lines.length) return;
    commitLines([]);
  };

  const boardCursor = getCanvasCursor(tool, activeWidth);
  const cursorXHotspot =
    tool === "eraser"
      ? Math.max(12, Math.ceil(activeWidth / 2) + 2)
      : Math.max(3, Math.ceil(activeWidth / 2));
  const cursorYHotspot = cursorXHotspot;

  return {
    tool,
    setTool,
    lines,
    strokeColor,
    setStrokeColor,
    strokeWidth,
    setStrokeWidth,
    eraserWidth,
    setEraserWidth,
    strokeStyle,
    setStrokeStyle,
    activeWidth,
    minWidth: MIN_WIDTH,
    maxWidth: MAX_WIDTH,
    updateActiveWidth,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    addSampleMark,
    handleUndo,
    handleRedo,
    handleClearCanvas,
    history,
    redoStack,
    boardCursor,
    cursorXHotspot,
    cursorYHotspot,
    colorPresets: COLOR_PRESETS,
    widthPresets: WIDTH_PRESETS,
    stylePresets: STYLE_PRESETS,
    sampleMarks: SAMPLE_MARKS,
  };
}
