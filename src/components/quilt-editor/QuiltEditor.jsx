import { useEffect, useMemo, useState } from "react";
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
    blockDesigns,
    gridMode,
    showCenterGuides,
    selectedBlockInstanceId,
    copiedBlockPlacement,
    onToggleGridMode,
    onToggleShowCenterGuides,
    onUpdateBoardDimension,
    onCellClick,
    deselectBlockPlacement,
    selectBlockPlacement,
    copyBlockPlacement,
    pasteBlockPlacement,
    moveBlockPlacement,
    removeBlockPlacement,
    addBlockPlacement,
    fillCell,
    clearBoard,
  } = useQuiltEditor();

  const [selectedBlockId, setSelectedBlockId] = useState(null);
  const [placementRow, setPlacementRow] = useState(1);
  const [placementCol, setPlacementCol] = useState(1);

  useEffect(() => {
    if (!selectedBlockId && blockDesigns.length > 0) {
      const firstId = blockDesigns[0]?.id ?? blockDesigns[0]?.block_design_id;
      setSelectedBlockId(firstId || null);
    }
  }, [blockDesigns, selectedBlockId]);

  const navigate = useNavigate();

  const boardSizeLabel = useMemo(
    () => `${rows} × ${columns} cells`,
    [rows, columns],
  );

  const selectedBlockPlacement = useMemo(() => {
    if (!selectedBlockInstanceId) return null;
    return layoutMatrix.blocks.find(
      (placement) =>
        String(placement.instanceId) === String(selectedBlockInstanceId),
    );
  }, [layoutMatrix.blocks, selectedBlockInstanceId]);

  const selectedBlockName = useMemo(() => {
    if (!selectedBlockPlacement?.block_design_id) return null;
    const design = blockDesigns.find((designItem) => {
      const id = designItem?.id ?? designItem?.block_design_id;
      return String(id) === String(selectedBlockPlacement.block_design_id);
    });
    return design?.name || "Saved block";
  }, [blockDesigns, selectedBlockPlacement]);

  return (
    <div className="quilt-editor-page min-h-screen bg-slate-50 p-4 sm:p-6">
      <div className="quilt-editor-header mb-6 space-y-3">
        <div className="flex gap-4 mx-5">
          <h1 className="text-2xl sm:text-3xl font-semibold text-theme-blue">
            Quilt Board Editor
          </h1>
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <button
              type="button"
              className="btn-nav-blue"
              onClick={() => navigate("/")}
            >
              Home
            </button>
            <button
              type="button"
              className="btn-nav-blue"
              onClick={() =>
                addBlockPlacement({
                  row: Math.max(1, placementRow) - 1,
                  col: Math.max(1, placementCol) - 1,
                  block_design_id: selectedBlockId,
                })
              }
              disabled={!selectedBlockId}
            >
              Place Block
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
              Block Placement
            </h2>
            <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
              <label className="block text-sm font-medium text-slate-700">
                Saved block
                <select
                  value={selectedBlockId || ""}
                  onChange={(event) => setSelectedBlockId(event.target.value)}
                  className="mt-2 block w-full rounded-2xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
                >
                  <option value="">Select a block design</option>
                  {blockDesigns.map((design) => {
                    const id = design?.id ?? design?.block_design_id;
                    return (
                      <option key={id} value={id}>
                        {design.name || `Block ${id}`}
                      </option>
                    );
                  })}
                </select>
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium text-slate-700">
                  Placement row
                  <input
                    type="number"
                    min="1"
                    max={rows}
                    value={placementRow}
                    onChange={(event) =>
                      setPlacementRow(
                        Math.min(
                          rows,
                          Math.max(1, Number(event.target.value) || 1),
                        ),
                      )
                    }
                    className="mt-2 block w-full rounded-2xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
                  />
                </label>
                <label className="block text-sm font-medium text-slate-700">
                  Placement column
                  <input
                    type="number"
                    min="1"
                    max={columns}
                    value={placementCol}
                    onChange={(event) =>
                      setPlacementCol(
                        Math.min(
                          columns,
                          Math.max(1, Number(event.target.value) || 1),
                        ),
                      )
                    }
                    className="mt-2 block w-full rounded-2xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
                  />
                </label>
              </div>
              <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-3">
                <div className="text-xs uppercase tracking-[0.16em] text-slate-500">
                  Selected block
                </div>
                <div className="text-sm text-slate-900">
                  {selectedBlockPlacement ? (
                    <>
                      <div className="font-semibold">{selectedBlockName}</div>
                      <div>
                        Row {selectedBlockPlacement.row + 1}, col{" "}
                        {selectedBlockPlacement.col + 1}
                      </div>
                      <div>
                        Size {selectedBlockPlacement.width} ×{" "}
                        {selectedBlockPlacement.height}
                      </div>
                    </>
                  ) : (
                    "Click a block on the board to select it."
                  )}
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={copyBlockPlacement}
                    disabled={!selectedBlockInstanceId}
                    className="btn-nav-blue disabled:opacity-50"
                  >
                    Copy
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      pasteBlockPlacement(placementRow - 1, placementCol - 1)
                    }
                    disabled={!copiedBlockPlacement || !selectedBlockInstanceId}
                    className="btn-nav-blue disabled:opacity-50"
                  >
                    Paste
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      removeBlockPlacement(selectedBlockInstanceId)
                    }
                    disabled={!selectedBlockInstanceId}
                    className="btn-nav-blue disabled:opacity-50"
                  >
                    Remove
                  </button>
                </div>
                <div className="text-xs text-slate-500">
                  Drag the selected block on the board to move it.
                </div>
                {copiedBlockPlacement && (
                  <div className="text-xs text-slate-500">
                    Copied block ready to paste at the current coordinates.
                  </div>
                )}
              </div>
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
            selectedBlockInstanceId={selectedBlockInstanceId}
            onCellClick={onCellClick}
            onBlockClick={selectBlockPlacement}
            onBlockMove={moveBlockPlacement}
            onBoardClick={deselectBlockPlacement}
          />
        </main>
      </div>
    </div>
  );
}
