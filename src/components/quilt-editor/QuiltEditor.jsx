import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import QuiltBoard from "./QuiltBoard.jsx";
import { useQuiltEditor } from "../../hooks/useQuiltEditor.js";

export default function QuiltEditor() {
  const {
    layoutMatrix,
    rows,
    columns,
    cellSizeInches,
    bindingWidthInches,
    bindingFillType,
    bindingFillValue,
    backgroundFillType,
    backgroundFillValue,
    blockThumbnails,
    gridMode,
    showCenterGuides,
    onToggleGridMode,
    onToggleShowCenterGuides,
    onUpdateBoardDimension,
    onCellClick,
    addBlockPlacement,
    fillCell,
    clearBoard,
  } = useQuiltEditor();

  const navigate = useNavigate();

  const boardSizeLabel = useMemo(
    () => `${rows} × ${columns} cells • ${cellSizeInches}" each`,
    [rows, columns, cellSizeInches],
  );

  return (
    <div className="quilt-editor-page min-h-screen bg-slate-50 p-4 sm:p-6">
      <div className="quilt-editor-header mb-6 space-y-3">
        <div className="flex gap-2 justify-between mx-5">
          <h1 className="text-2xl sm:text-3xl font-semibold text-theme-blue">
            Quilt Board Editor
          </h1>
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <button
              type="button"
              className="btn-nav-blue"
              onClick={() => navigate("/")}
            >
              Home Page
            </button>
            <button
              type="button"
              className="btn-nav-blue"
              onClick={() =>
                addBlockPlacement({
                  row: 0,
                  col: 0,
                  width: 4,
                  height: 4,
                  block_design_id:
                    Object.keys(blockThumbnails)[0] || "sample-4x4",
                })
              }
            >
              Add 4×4 Block
            </button>

            <button
              type="button"
              className="btn-nav-blue"
              onClick={() => fillCell(0, 0)}
            >
              Fill sample cell
            </button>

            <button
              type="button"
              className="toggle-editor"
              onClick={clearBoard}
            >
              Clear board
            </button>
          </div>
        </div>
      </div>

      <div className="quilt-editor-layout grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="properties-panel space-y-6">
          <section className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-theme-blue">
              Board Settings
            </h2>
            <div className="grid gap-4">
              <label className="block text-sm font-medium text-slate-700">
                Rows
                <input
                  type="number"
                  min="1"
                  value={rows}
                  onChange={(event) =>
                    onUpdateBoardDimension(
                      "rows",
                      parseInt(event.target.value, 10),
                    )
                  }
                  className="mt-2 block w-full rounded-2xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Columns
                <input
                  type="number"
                  min="1"
                  value={columns}
                  onChange={(event) =>
                    onUpdateBoardDimension(
                      "columns",
                      parseInt(event.target.value, 10),
                    )
                  }
                  className="mt-2 block w-full rounded-2xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Cell size (inches)
                <input
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={cellSizeInches}
                  onChange={(event) =>
                    onUpdateBoardDimension(
                      "cellSizeInches",
                      parseFloat(event.target.value),
                    )
                  }
                  className="mt-2 block w-full rounded-2xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Binding width (inches)
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={bindingWidthInches}
                  onChange={(event) =>
                    onUpdateBoardDimension(
                      "bindingWidthInches",
                      parseFloat(event.target.value),
                    )
                  }
                  className="mt-2 block w-full rounded-2xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
                />
              </label>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-theme-blue">
              Board Style
            </h2>
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
              <div className="flex items-center justify-between gap-4">
                <span className="font-medium text-slate-900">Binding</span>
                <span>{bindingFillType}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="font-medium text-slate-900">Background</span>
                <span>{backgroundFillType}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="font-medium text-slate-900">Grid</span>
                <button
                  type="button"
                  onClick={onToggleGridMode}
                  className="toggle-editor"
                >
                  {gridMode}
                </button>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="font-medium text-slate-900">
                  Center guides
                </span>
                <button
                  type="button"
                  onClick={onToggleShowCenterGuides}
                  className="toggle-editor"
                >
                  {showCenterGuides ? "On" : "Off"}
                </button>
              </div>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-theme-blue">
              Board Info
            </h2>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
              <p className="mb-2 text-slate-900">{boardSizeLabel}</p>
              <p className="mb-2">
                Layout data has {layoutMatrix.blocks.length} block placement(s).
              </p>
              <p className="text-slate-500">
                Tap or click a cell in the board to toggle a sample fill.
              </p>
            </div>
          </section>
        </aside>

        <main className="quilt-editor-main rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
          <QuiltBoard
            layoutMatrix={layoutMatrix}
            rows={rows}
            columns={columns}
            cellSizeInches={cellSizeInches}
            bindingWidthInches={bindingWidthInches}
            bindingFillType={bindingFillType}
            bindingFillValue={bindingFillValue}
            backgroundFillType={backgroundFillType}
            backgroundFillValue={backgroundFillValue}
            blockThumbnails={blockThumbnails}
            gridMode={gridMode}
            showCenterGuides={showCenterGuides}
            onCellClick={onCellClick}
          />
        </main>
      </div>
    </div>
  );
}
