import { useBlockEditorContext } from "../../../contexts/BlockEditorContext.jsx";

export default function SizeProperties({
  selectedShape,
  selectedIds,
  radius,
  handleRadiusChange,
  onUpdateShape,
  selectedCount,
}) {
  const {
    onTogglePathEdit,
    onAddPath,
    pathEditMode,
    pathAddMode,
    onFlipHorizontal,
    onFlipVertical,
    onBringForward,
    onSendBackward,
    onBringToFront,
    onSendToBack,
  } = useBlockEditorContext();
  const hasRadius = selectedShape.radius !== undefined;
  const canEditPath = selectedShape && selectedCount === 1;

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <h4 className="shape-section__header">Transform</h4>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            className="shape-adjustments-btn"
            onClick={() => onFlipHorizontal(selectedIds)}
            disabled={selectedCount === 0}
            title="Mirror shape horizontally (left ↔ right)"
          >
            ↔️ Flip
          </button>
          <button
            type="button"
            className="shape-adjustments-btn"
            onClick={() => onFlipVertical(selectedIds)}
            disabled={selectedCount === 0}
            title="Mirror shape vertically (top ↔ bottom)"
          >
            ↕️ Flip
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <h4 className="shape-section__header">Layering</h4>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            className="shape-adjustments-btn"
            onClick={() => onBringForward(selectedIds)}
            disabled={selectedCount === 0}
            title="Bring Forward"
          >
            Forward
          </button>
          <button
            type="button"
            className="shape-adjustments-btn"
            onClick={() => onSendBackward(selectedIds)}
            disabled={selectedCount === 0}
            title="Send Backward"
          >
            Backward
          </button>
          <button
            type="button"
            className="shape-adjustments-btn"
            onClick={() => onBringToFront(selectedIds)}
            disabled={selectedCount === 0}
            title="Bring to Front"
          >
            To Front
          </button>
          <button
            type="button"
            className="shape-adjustments-btn"
            onClick={() => onSendToBack(selectedIds)}
            disabled={selectedCount === 0}
            title="Send to Back"
          >
            To Back
          </button>
        </div>
      </div>

      <div className="property-group">
        <button
          id="aspect-ratio-toggle"
          type="button"
          className={`btn-aspect-ratio ${selectedShape.aspectRatioLocked ? "locked" : "unlocked"}`}
          onClick={() =>
            onUpdateShape(selectedShape.id, {
              aspectRatioLocked: !selectedShape.aspectRatioLocked,
            })
          }
          title={
            selectedShape.aspectRatioLocked
              ? "Unlock to resize freely"
              : "Lock to resize proportionally"
          }
        >
          {selectedShape.aspectRatioLocked
            ? "Aspect Ratio: Locked"
            : "Aspect Ratio: Unlocked"}
        </button>
      </div>

      {hasRadius && (
        <div className="inline-flex items-center justify-between gap-2">
          <label className="whitespace-nowrap text-sm font-semibold text-theme-blue">Radius (in)</label>
          <input
            type="number"
            value={radius}
            onChange={handleRadiusChange}
            min="0.1"
            step="0.1"
            className="w-15 text-sm border text-theme-blue border-theme-blue rounded px-1"
          />
        </div>
      )}

      <div className="shape-adjustments-actions">
        <button
          type="button"
          className={`shape-adjustments-btn ${pathAddMode ? "shape-adjustments-btn--active" : ""}`}
          onClick={onAddPath}
          disabled={!canEditPath}
          title={pathAddMode ? "Save path changes" : "Add anchor points to the selected path"}
        >
          {pathAddMode ? "Save Path" : "Add Path"}
        </button>
        <button
          type="button"
          className={`shape-adjustments-btn ${pathEditMode ? "shape-adjustments-btn--active" : ""}`}
          onClick={onTogglePathEdit}
          disabled={!canEditPath}
          title={
            pathEditMode
              ? "Save path changes"
              : selectedShape?.type === "path"
                ? "Edit path anchor points"
                : "Convert to path and edit anchor points"
          }
        >
          {pathEditMode ? "Save Path" : "Edit Path"}
        </button>
        <button
          type="button"
          className="shape-adjustments-btn shape-adjustments-btn--disabled"
          disabled
          title="Delete path is not available in this editor yet"
        >
          Delete Path
        </button>
      </div>
    </div>
  );
}
