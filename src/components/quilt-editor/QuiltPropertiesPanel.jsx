import { useMemo } from "react";
import { useSwatchImport } from "../../hooks/useSwatchImport.js";
import { useHoldRotateBlock } from "../../hooks/useHoldRotateBlock.js";
import { useRotationInput } from "../../hooks/useRotationInput.js";
import BoardFillProperties from "./BoardFillProperties.jsx";

const normalizeFillType = (value, fallback = "color") => {
  if (typeof value !== "string") {
    return fallback;
  }

  const normalized = value.trim().toLowerCase();
  return normalized === "image" || normalized === "color" ? normalized : fallback;
};

const normalizeAppearanceValue = (value, fallback) => {
  if (value == null) {
    return fallback;
  }

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) {
      return fallback;
    }

    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && typeof parsed === "object") {
        return { ...fallback, ...parsed };
      }
    } catch {
      // fall through to simple string color coercion
    }

    return { color: trimmed };
  }

  if (typeof value === "object") {
    return { ...fallback, ...value };
  }

  return fallback;
};

export default function QuiltPropertiesPanel({
  rows,
  columns,
  bindingWidthInches,
  bindingFillType,
  bindingFillValue,
  backgroundFillType,
  backgroundFillValue,
  cellFillType,
  cellFillValue,
  blockDesigns,
  onApplyRecentColor,
  selectedCellRange,
  onApplySelectedCellFill,
  selectedBlockId,
  selectedBlockInstanceId,
  selectedBlockInstanceIds = [],
  selectedBlockPlacement,
  copiedBlockPlacements = [],
  pasteTargetCell,
  isPasteTargetMode = false,
  selectedBlockName,
  placementRow,
  placementCol,
  onSelectBlock,
  onPlacementRowChange,
  onPlacementColChange,
  onAddBlockPlacement,
  onRotateBlock,
  onFlipHorizontal,
  onFlipVertical,
  onRemoveBlockPlacement,
  onCopyBlockPlacement,
  onPasteBlockPlacement,
  onUpdateBoardDimension,
  onUpdateBoardAppearance,
  snapToGrid = false,
  onSnapToggle,
}) {
  const blockOptions = useMemo(
    () =>
      blockDesigns.map((design) => {
        const id = design?.id ?? design?.blockDesignId;
        return {
          id,
          name: design.name || `Block ${id}`,
        };
      }),
    [blockDesigns],
  );

  const canPlaceBlock = Boolean(selectedBlockId);
  const hasSelectedBlockInstance = selectedBlockInstanceIds.length > 0;
  const normalizedBindingFillType = normalizeFillType(bindingFillType, "color");
  const normalizedBindingFillValue = normalizeAppearanceValue(bindingFillValue, { color: "#ffffff" });
  const { swatches, loading: swatchesLoading, error: swatchesError } = useSwatchImport(true);

  const { bindRotateHoldHandlers } = useHoldRotateBlock(selectedBlockPlacement, onRotateBlock, {
    snapToGrid,
    snapStep: 5,
  });

  const {
    value: rotationInputValue,
    onChange: handleRotationInputChange,
    onBlur: handleRotationInputBlur,
  } = useRotationInput({
    selectedBlockPlacement,
    onRotateBlock,
    snapToGrid,
    snapStep: 5,
  });

  return (
    <section className="space-y-4">
      <h2 className="mt-3 text-center sm:text-base font-semibold uppercase tracking-[0.16em] text-theme-blue">
        Board Placement
      </h2>
      <div className="grid gap-4 rounded-xl border border-slate-300 bg-slate-100
       p-4 text-sm text-theme-blue">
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
                onPlacementRowChange(Math.min(rows, Math.max(1, Number(event.target.value) || 1)))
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
                  Math.min(columns, Math.max(1, Number(event.target.value) || 1)),
                )
              }
              className="board-control-placement"
            />
          </label>
        </div>
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3">
          <div className="text-xs uppercase tracking-[0.14em] text-theme-blue">Block Actions</div>
          <div className="text-sm text-slate-900">
            {selectedBlockInstanceIds.length > 1 ? (
              <div className="font-semibold">{selectedBlockInstanceIds.length} blocks selected</div>
            ) : selectedBlockInstanceId && selectedBlockPlacement ? (
              <>
                <div className="font-semibold">{selectedBlockName || "Saved block"}</div>
                <div>
                  Row: {selectedBlockPlacement.row + 1}, Column: {selectedBlockPlacement.col + 1}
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
              disabled={copiedBlockPlacements.length === 0 || !pasteTargetCell}
              className="btn-board-action disabled:opacity-50"
            >
              Paste
            </button>

            <button
              type="button"
              onClick={onFlipHorizontal}
              disabled={!hasSelectedBlockInstance}
              className="btn-board-action disabled:opacity-50"
            >
              Flip Horizontal
            </button>

            <button
              type="button"
              onClick={onFlipVertical}
              disabled={!hasSelectedBlockInstance}
              className="btn-board-action disabled:opacity-50"
            >
              Flip Vertical
            </button>
          </div>
          <div className="space-y-2">
            <label className="inline-block text-xs sm:text-sm font-medium text-theme-blue">
              Rotation degrees
              <input
                type="number"
                min="0"
                max="359"
                step={snapToGrid ? 5 : 1}
                value={rotationInputValue}
                onChange={handleRotationInputChange}
                onBlur={handleRotationInputBlur}
                className="board-control-placement w-2 h-4"
                placeholder="0"
              />
            </label>

            <button
              type="button"
              onClick={onSnapToggle}
              className="w-fit rounded-md border border-slate-200 bg-slate-100 px-3 py-2 text-left text-xs font-medium text-theme-blue transition hover:bg-slate-200"
              title="Toggle snap to grid"
            >
              {snapToGrid ? "Snap: On" : "Snap: Off"}
            </button>

            <div className="text-xs text-slate-500">
              {snapToGrid ? "Rotation is snapped to 5° increments." : "Rotation is freeform."}
            </div>
          </div>
          <div className="text-xs text-slate-500">
            Drag the selected block on the board to move it.
          </div>
          {copiedBlockPlacements.length > 0 && isPasteTargetMode && !pasteTargetCell && (
            <div className="text-xs text-amber-600">
              Paste target not selected. Click a board cell, then press Paste.
            </div>
          )}
          {copiedBlockPlacements.length > 0 && isPasteTargetMode && pasteTargetCell && (
            <div className="text-xs text-amber-600">
              Target selected at row {pasteTargetCell.row + 1}, column {pasteTargetCell.col + 1}.
              Press Paste to place.
            </div>
          )}
          {!isPasteTargetMode && copiedBlockPlacements.length > 0 && (
            <div className="text-xs text-slate-500">
              Copied block ready to paste. Click a board cell, then press Paste.
            </div>
          )}
        </div>
      </div>

      <div className="space-y-4 rounded-xl border border-slate-300 bg-slate-100 p-4 text-sm text-theme-blue">
        <div className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em]">
          Select Binding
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
                onUpdateBoardDimension("bindingWidthInches", parseFloat(event.target.value))
              }
              className="board-control-placement"
            />
          </label>
          <label className="block text-xs sm:text-sm font-medium text-theme-blue">
            Binding type
            <select
              value={normalizedBindingFillType}
              onChange={(event) => onUpdateBoardAppearance("bindingFillType", event.target.value)}
              className="board-control-placement"
            >
              <option value="color">Color</option>
              <option value="image">Fabric</option>
            </select>
          </label>
          {normalizedBindingFillType === "color" ? (
            <label className="block text-xs sm:text-sm font-medium text-theme-blue">
              Binding color
              <input
                type="color"
                value={normalizedBindingFillValue.color || "#ffffff"}
                onChange={(event) =>
                  onUpdateBoardAppearance("bindingFillValue", {
                    color: event.target.value,
                  })
                }
                className="w-full h-10 rounded-md border border-slate-200"
              />
            </label>
          ) : (
            <label className="block text-xs sm:text-sm font-medium text-theme-blue">
              Binding fabric
              <select
                value={bindingFillValue?.url || ""}
                onChange={(event) =>
                  onUpdateBoardAppearance("bindingFillValue", {
                    url: event.target.value,
                  })
                }
                className="board-control-placement"
              >
                <option value="">Choose binding swatch</option>
                {swatches?.map((swatch) => (
                  <option key={swatch.id} value={swatch.image_url}>
                    {swatch.name || `Fabric ${swatch.id}`}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </div>

      <BoardFillProperties
        backgroundFillType={backgroundFillType}
        backgroundFillValue={backgroundFillValue}
        cellFillType={cellFillType}
        cellFillValue={cellFillValue}
        selectedCellRange={selectedCellRange}
        onApplySelectedCellFill={onApplySelectedCellFill}
        onUpdateBoardAppearance={onUpdateBoardAppearance}
        onApplyRecentColor={onApplyRecentColor}
      />
    </section>
  );
}
