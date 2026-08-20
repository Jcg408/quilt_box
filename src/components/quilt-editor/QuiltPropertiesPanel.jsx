import { useMemo } from "react";

export default function QuiltPropertiesPanel({
  rows,
  columns,
  bindingWidthInches,
  bindingFillType,
  bindingFillValue,
  backgroundFillType,
  backgroundFillValue,
  blockDesigns,
  selectedBlockId,
  selectedBlockInstanceId,
  selectedBlockPlacement,
  copiedBlockPlacement,
  selectedBlockName,
  placementRow,
  placementCol,
  onSelectBlock,
  onPlacementRowChange,
  onPlacementColChange,
  onAddBlockPlacement,
  onRemoveBlockPlacement,
  onCopyBlockPlacement,
  onPasteBlockPlacement,
  onUpdateBoardDimension,
}) {
  const blockOptions = useMemo(
    () =>
      blockDesigns.map((design) => {
        const id = design?.id ?? design?.block_design_id;
        return {
          id,
          name: design.name || `Block ${id}`,
        };
      }),
    [blockDesigns],
  );

  const canPlaceBlock = Boolean(selectedBlockId);
  const hasSelectedBlockInstance = Boolean(selectedBlockInstanceId);

  return (
    <section className="space-y-4">
      <h2 className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-theme-blue">
        Board Placement
      </h2>
      <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-theme-blue">
        <label className="block text-xs sm:text-sm font-medium text-theme-blue">
          Select Block
          <select
            value={selectedBlockId || ""}
            onChange={(event) => onSelectBlock(event.target.value)}
            className="board-control-placement"
          >
            <option value="">Select a block design</option>
            {blockOptions.map((block) => (
              <option key={block.id} value={block.id}>
                {block.name}
              </option>
            ))}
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
                onPlacementRowChange(
                  Math.min(rows, Math.max(1, Number(event.target.value) || 1)),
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
                onPlacementColChange(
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
            {selectedBlockInstanceId && selectedBlockPlacement ? (
              <>
                <div className="font-semibold">
                  {selectedBlockName || "Saved block"}
                </div>
                <div>
                  Row: {selectedBlockPlacement.row + 1}, Column:{" "}
                  {selectedBlockPlacement.col + 1}
                </div>
              </>
            ) : selectedBlockInstanceId ? (
              <div className="text-sm text-slate-900">
                Selected block instance: {selectedBlockInstanceId}
              </div>
            ) : null}
          </div>
          <div className="grid-flow-row md:grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onAddBlockPlacement}
              disabled={!canPlaceBlock}
              className="btn-board-action disabled:opacity-50"
            >
              Set Block
            </button>
            <button
              type="button"
              onClick={onRemoveBlockPlacement}
              disabled={!hasSelectedBlockInstance}
              className="btn-board-action disabled:opacity-50"
            >
              Remove
            </button>
            <button
              type="button"
              onClick={onCopyBlockPlacement}
              disabled={!hasSelectedBlockInstance}
              className="btn-board-action disabled:opacity-50"
            >
              Copy
            </button>
            <button
              type="button"
              onClick={onPasteBlockPlacement}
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
  );
}
