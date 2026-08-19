import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import QuiltBoard from "./QuiltBoard.jsx";
import { useKeyboardShortcuts } from "../../hooks/useKeyboardShortcuts.js";
import { useQuiltEditor } from "../../hooks/useQuiltEditor.js";
import { getGridButtonText } from "../../utils/gridHelpers.js";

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
    onZoomIn,
    onZoomOut,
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
  const [isHeaderOpen, setIsHeaderOpen] = useState(false);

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

  const selectedBlockIds = selectedBlockInstanceId
    ? [selectedBlockInstanceId]
    : [];

  const pasteSelectedBlockPlacement = () => {
    if (!copiedBlockPlacement) return;

    const baseRow =
      selectedBlockPlacement?.row ?? copiedBlockPlacement.row ?? 0;
    const baseCol =
      selectedBlockPlacement?.col ?? copiedBlockPlacement.col ?? 0;

    const row = Math.min(rows - 1, baseRow + 1);
    const col = Math.min(columns - 1, baseCol + 1);

    pasteBlockPlacement(row, col);
  };

  useKeyboardShortcuts({
    selectedIds: selectedBlockIds,
    copiedShapes: copiedBlockPlacement ? [copiedBlockPlacement] : [],
    onDelete: () => {
      if (selectedBlockInstanceId) {
        removeBlockPlacement(selectedBlockInstanceId);
      }
    },
    onCopy: copyBlockPlacement,
    onPaste: pasteSelectedBlockPlacement,
    onSelectAll: () => {},
    onEscape: deselectBlockPlacement,
    onEnter: () => {},
    onMove: () => {},
  });

  return (
    <div className="min-h-screen bg-slate-50 px-4 sm:px-6">
      <div className="items-center justify-between sm:gap-4 bg-white py-2">
        <div className="flex flex-col mx-3 ">
          <p className="text-md sm:text-xl font-semibold text-theme-blue">
            Quilt Board Editor
          </p>
          <button
            type="button"
            className="my-3 text-md font-semibold text-theme-blue transition hover:text-hover-blue sm:hidden"
            onClick={() => setIsHeaderOpen(!isHeaderOpen)}
          >
            {isHeaderOpen ? "Hide Board Controls ▾" : "Show Board Controls ▸"}
          </button>
          <div
            className={`${isHeaderOpen ? "flex" : "hidden"} relative flex-wrap items-center gap-3 sm:flex`}
          >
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
            <label className="block text-xs sm:text-sm font-medium text-theme-blue">
              Board Rows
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
                className="board-control-row-column"
              />
            </label>
            <label className="block text-xs sm:text-sm font-medium text-theme-blue">
              Board Columns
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
                className="board-control-row-column"
              />
            </label>
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={onZoomOut}
                className="toggle-editor"
              >
                Zoom -
              </button>
              <button
                type="button"
                onClick={onZoomIn}
                className="toggle-editor"
              >
               Zoom +
              </button>
            </div>
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={onToggleGridMode}
                className="toggle-editor"
              >
                {getGridButtonText(gridMode)}
              </button>
            </div>
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={onToggleShowCenterGuides}
                className="toggle-editor"
              >
                {showCenterGuides ? "Center Guides: On" : "Center Guides: Off"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="properties-panel space-y-6 mt-1">
          <section className="space-y-4">
            <h2 className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-theme-blue">
              Board Placement
            </h2>
            <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-theme-blue">
              <label className="block text-xs sm:text-sm font-medium text-theme-blue">
                Select Block
                <select
                  value={selectedBlockId || ""}
                  onChange={(event) => setSelectedBlockId(event.target.value)}
                  className="board-control-placement"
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
                <label className="block text-xs sm:text-sm font-medium text-theme-blue">
                  Place at row:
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
                    className="board-control-placement"
                  />
                </label>
                <label className="block text-xs sm:text-sm font-medium text-theme-blue">
                  Place at column:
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
                    className="board-control-placement"
                  />
                </label>
              </div>
              <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3">
                <div className="text-xs uppercase tracking-[0.14em] text-theme-blue">
                  Block Actions
                </div>
                <div className="text-sm text-slate-900">
                  {selectedBlockPlacement && (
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
                  )}
                </div>
                <div className="grid-flow-row md:grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      addBlockPlacement({
                        row: Math.max(1, placementRow) - 1,
                        col: Math.max(1, placementCol) - 1,
                        block_design_id: selectedBlockId,
                      })
                    }
                    disabled={!selectedBlockId}
                    className="btn-board-action disabled:opacity-50"
                  >
                    Set Block
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      removeBlockPlacement(selectedBlockInstanceId)
                    }
                    disabled={!selectedBlockInstanceId}
                    className="btn-board-action disabled:opacity-50"
                  >
                    Remove
                  </button>
                  <button
                    type="button"
                    onClick={copyBlockPlacement}
                    disabled={!selectedBlockInstanceId}
                    className="btn-board-action disabled:opacity-50"
                  >
                    Copy
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      pasteBlockPlacement(placementRow - 1, placementCol - 1)
                    }
                    disabled={!copiedBlockPlacement}
                    className="btn-board-action disabled:opacity-50"
                  >
                    Paste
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
              <div className="grid gap-4">
                <label className="block text-xs sm:text-sm font-medium text-theme-blue">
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
                    className="board-control-placement"
                  />
                </label>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs sm:text-sm text-theme-blue">
                    Binding Fill
                  </span>
                  <span>{bindingFillType}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs sm:text-sm text-theme-blue">
                    Background Fill
                  </span>
                  <span>{backgroundFillType}</span>
                </div>
              </div>
            </div>
          </section>
        </aside>

        <main className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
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
