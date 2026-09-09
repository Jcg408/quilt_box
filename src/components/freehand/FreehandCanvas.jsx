import { useState, useRef } from "react";
import { Stage, Layer, Line } from "react-konva";
import {
  COLOR_PRESETS,
  WIDTH_PRESETS,
  STYLE_PRESETS,
  SAMPLE_MARKS,
  getSwatchClassName,
  getToolToggleClassName,
  getSamplePoints,
  createStroke,
  appendPointToStroke,
} from "../../utils/freehandPresets";

function FreehandCanvas() {
  const [tool, setTool] = useState("pen");
  const [lines, setLines] = useState([]);
  const [history, setHistory] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [strokeColor, setStrokeColor] = useState(COLOR_PRESETS[0].value);
  const [strokeWidth, setStrokeWidth] = useState(WIDTH_PRESETS[1].value);
  const [strokeStyle, setStrokeStyle] = useState(STYLE_PRESETS[0]);
  const isDrawing = useRef(false);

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
      strokeWidth,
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
      strokeWidth,
      strokeStyle,
      point: {
        x: getSamplePoints(points, sampleIndex)[0],
        y: getSamplePoints(points, sampleIndex)[1],
      },
    });

    sampleStroke.points = getSamplePoints(points, sampleIndex);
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

  return (
    <div className="grid min-h-screen w-screen place-items-center bg-theme-light-blue p-4">
      <div className="w-full max-w-5xl rounded-xl border border-theme-blue bg-white p-4 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-md border border-theme-blue bg-theme-paper p-3 text-theme-blue">
          <select
            value={tool}
            onChange={(e) => setTool(e.target.value)}
            className="rounded border border-slate-300 bg-white px-2 py-1 text-sm"
          >
            <option value="pen">🖊️ Pen</option>
            <option value="eraser">🧽 Eraser</option>
          </select>

          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Colors</span>
            {COLOR_PRESETS.map((color) => (
              <button
                key={color.id}
                type="button"
                aria-label={`Use ${color.value} pen color`}
                onClick={() => setStrokeColor(color.value)}
                className={getSwatchClassName(color.value, strokeColor === color.value)}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Width</span>
            {WIDTH_PRESETS.map((width) => (
              <button
                key={width.id}
                type="button"
                onClick={() => setStrokeWidth(width.value)}
                className={getToolToggleClassName(strokeWidth === width.value)}
              >
                {width.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Style</span>
            {STYLE_PRESETS.map((styleOption) => (
              <button
                key={styleOption.id}
                type="button"
                onClick={() => setStrokeStyle(styleOption)}
                className={getToolToggleClassName(strokeStyle.id === styleOption.id)}
              >
                {styleOption.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Samples</span>
            {SAMPLE_MARKS.map((sample, sampleIndex) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => addSampleMark(sample.points, sampleIndex + lines.length)}
                className="rounded border border-theme-blue bg-white px-2 py-1 text-xs font-medium text-theme-blue"
              >
                {sample.label}
              </button>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={handleUndo}
              disabled={!history.length}
              className="rounded border border-slate-400 bg-white px-3 py-1 text-sm text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Undo
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={!redoStack.length}
              className="rounded border border-slate-400 bg-white px-3 py-1 text-sm text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Redo
            </button>
            <button
              type="button"
              onClick={handleClearCanvas}
              className="rounded border border-slate-400 bg-white px-3 py-1 text-sm text-slate-700"
            >
              Clear Board
            </button>
          </div>
        </div>

        <div className={`paper-board ${tool === "eraser" ? "cursor-cell" : "cursor-crosshair"}`}>
          <Stage
            width={window.innerWidth - 80}
            height={window.innerHeight - 220}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleMouseDown}
            onTouchMove={handleMouseMove}
            onTouchEnd={handleMouseUp}
          >
            <Layer>
              {lines.map((line, i) => (
                <Line
                  key={`${line.tool}-${i}-${line.points.length}`}
                  points={line.points}
                  stroke={line.tool === "eraser" ? "#000000" : line.strokeColor}
                  strokeWidth={line.strokeWidth}
                  dash={line.tool === "eraser" ? [] : line.dash}
                  tension={0.5}
                  lineCap="round"
                  lineJoin="round"
                  globalCompositeOperation={
                    line.tool === "eraser" ? "destination-out" : "source-over"
                  }
                />
              ))}
            </Layer>
          </Stage>
        </div>
      </div>
    </div>
  );
}

export default FreehandCanvas;
