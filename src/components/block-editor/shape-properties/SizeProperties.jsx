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
    onClearPath,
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
  const isPathShape = selectedShape?.type === "path";
  const hasOriginalShape = isPathShape && selectedShape?.originalShape;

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
            ↔️ Flip Horizontal
          </button>
          <button
            type="button"
            className="shape-adjustments-btn"
            onClick={() => onFlipVertical(selectedIds)}
            disabled={selectedCount === 0}
            title="Mirror shape vertically (top ↔ bottom)"
          >
            ↕️ Flip Vertical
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
        >
          {pathAddMode ? "Save Path" : "Add Path"}
        </button>
        <button
          type="button"
          className={`shape-adjustments-btn ${pathEditMode ? "shape-adjustments-btn--active" : ""}`}
          onClick={onTogglePathEdit}
          disabled={!canEditPath}
        >
          {pathEditMode ? "Save Path" : "Edit Path"}
        </button>
        <button
          type="button"
          className="shape-adjustments-btn"
          onClick={onClearPath}
          disabled={!hasOriginalShape}
          title="Restore to original shape and remove path edits"
        >
          Clear Paths
        </button>
      </div>
    </div>
  );
}
