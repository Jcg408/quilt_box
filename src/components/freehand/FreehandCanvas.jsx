import { Stage, Layer, Line } from "react-konva";
import { useFreehandCanvas } from "../../hooks/useFreehandCanvas";
import { getSwatchClassName, getToolToggleClassName } from "../../utils/freehandPresets";

function FreehandCanvas() {
  const {
    tool,
    setTool,
    lines,
    strokeColor,
    setStrokeColor,
    activeWidth,
    minWidth,
    maxWidth,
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
    colorPresets,
    widthPresets,
    stylePresets,
    sampleMarks,
    strokeStyle,
    setStrokeStyle,
    setEraserWidth,
    setStrokeWidth,
  } = useFreehandCanvas();

  return (
    <div className="grid min-h-screen w-screen place-items-center bg-theme-light-blue p-4">
      <div className="w-full max-w-5xl rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-md border border-slate-200 bg-[#a2cee5] p-3 text-theme-blue">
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
            {colorPresets.map((color) => (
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
            <span className="text-sm font-medium">
              {tool === "eraser" ? "Eraser" : "Pen"} Width
            </span>
            <div className="flex items-center gap-2 rounded border border-slate-300 bg-white px-2 py-1">
              <button
                type="button"
                onClick={() => updateActiveWidth(activeWidth - 2)}
                className="h-6 w-6 rounded border border-slate-300 bg-slate-50 text-sm font-medium text-slate-700"
                aria-label="Decrease width"
              >
                −
              </button>
              <input
                type="range"
                min={minWidth}
                max={maxWidth}
                step={1}
                value={activeWidth}
                onChange={(event) => updateActiveWidth(Number(event.target.value))}
                className="h-2 w-24 accent-theme-blue"
                aria-label={`${tool === "eraser" ? "Eraser" : "Pen"} width`}
              />
              <button
                type="button"
                onClick={() => updateActiveWidth(activeWidth + 2)}
                className="h-6 w-6 rounded border border-slate-300 bg-slate-50 text-sm font-medium text-slate-700"
                aria-label="Increase width"
              >
                +
              </button>
              <span className="min-w-8 text-right text-xs font-semibold text-slate-700">
                {activeWidth}px
              </span>
            </div>
            {widthPresets.map((width) => (
              <button
                key={width.id}
                type="button"
                onClick={() => {
                  if (tool === "eraser") {
                    setEraserWidth(width.value);
                    return;
                  }

                  setStrokeWidth(width.value);
                }}
                className={getToolToggleClassName(activeWidth === width.value)}
              >
                {width.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Style</span>
            {stylePresets.map((styleOption) => (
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
            {sampleMarks.map((sample, sampleIndex) => (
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

        <div
          className="paper-board"
          style={{
            cursor: `url(${boardCursor}) ${cursorXHotspot} ${cursorYHotspot}, crosshair`,
          }}
        >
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
              {lines.map((line, i) => {
                if (line.tool === "eraser") {
                  return (
                    <Line
                      key={`${line.tool}-${i}-${line.points.length}`}
                      points={line.points}
                      stroke="black"
                      strokeWidth={line.strokeWidth}
                      tension={0.5}
                      lineCap="round"
                      lineJoin="round"
                      globalCompositeOperation="destination-out"
                    />
                  );
                }

                return (
                  <Line
                    key={`${line.tool}-${i}-${line.points.length}`}
                    points={line.points}
                    stroke={line.strokeColor}
                    strokeWidth={line.strokeWidth}
                    dash={line.dash}
                    tension={0.5}
                    lineCap="round"
                    lineJoin="round"
                    globalCompositeOperation="source-over"
                  />
                );
              })}
            </Layer>
          </Stage>
        </div>
      </div>
    </div>
  );
}

export default FreehandCanvas;
