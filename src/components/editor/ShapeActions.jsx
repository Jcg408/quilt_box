import { useEditorContext } from "../../contexts/EditorContext.jsx";

function ShapeActions() {
  const {
    selectedIds,
    selectedShape,
    canUndo,
    canPaste,
    pathEditMode,
    pathAddMode,
    onUndo,
    onCopy,
    onPaste,
    onDelete,
    onFlipHorizontal,
    onFlipVertical,
    onBringToFront,
    onSendToBack,
    onBringForward,
    onSendBackward,
    onTogglePathEdit,
    onAddPath,
  } = useEditorContext();

  const selectedCount = selectedIds.length;
  const isPath = selectedShape?.type === "path";
  const hasSelection = selectedCount === 1;

  return (
    <div className="actions-content">
      <div className="action-section">
        <h4>Edit Actions</h4>
        <button
          className="action-button undo-button"
          onClick={onUndo}
          disabled={!canUndo}
        >
          ↶ Undo
        </button>
        <button
          className="action-button copy-button"
          onClick={onCopy}
          disabled={selectedCount === 0}
          title="Copy selected shape(s) (Cmd/Ctrl+C)"
        >
          📋 Copy
        </button>
        <button
          className="action-button paste-button"
          onClick={onPaste}
          disabled={!canPaste}
          title="Paste shape(s) (Cmd/Ctrl+V)"
        >
          📄 Paste
        </button>
        <button
          className="action-button delete-button"
          onClick={onDelete}
          disabled={selectedCount === 0}
          title="Delete selected shape(s)"
        >
          🗑 Delete
        </button>
      </div>

      <div className="action-section">
        <h4>Shape Path Editing</h4>
        <button
          className={`action-button path-button ${pathAddMode ? "active" : ""}`}
          onClick={onAddPath}
          disabled={!hasSelection}
          title={
            pathAddMode
              ? "Save path changes"
              : "Convert to path and add anchor points"
          }
        >
          {pathAddMode ? "✓ Save Path" : "✚ Add Path"}
        </button>
        <button
          className={`action-button path-button ${pathEditMode ? "active" : ""}`}
          onClick={onTogglePathEdit}
          disabled={!hasSelection}
          title={
            pathEditMode
              ? "Save path changes"
              : isPath
                ? "Edit path anchor points"
                : "Convert to path and edit anchor points"
          }
        >
          {pathEditMode ? "✓ Save Path" : "✏️ Edit Path"}
        </button>
      </div>

      <div className="action-section">
        <h4>Transform</h4>
        <button
          className="action-button flip-button"
          onClick={onFlipHorizontal}
          disabled={selectedCount === 0}
          title="Mirror shape horizontally (left ↔ right)"
        >
          ↔️ Flip Horizontal
        </button>
        <button
          className="action-button flip-button"
          onClick={onFlipVertical}
          disabled={selectedCount === 0}
          title="Mirror shape vertically (top ↔ bottom)"
        >
          ↕️ Flip Vertical
        </button>
      </div>

      <div className="action-section">
        <h4>Layer Ordering</h4>
        <button
          className="action-button layer-button"
          onClick={onBringToFront}
          disabled={selectedCount === 0}
          title="Bring to Front"
        >
          ⬆️⬆️ To Front
        </button>
        <button
          className="action-button layer-button"
          onClick={onBringForward}
          disabled={selectedCount === 0}
          title="Bring Forward"
        >
          ⬆️ Forward
        </button>
        <button
          className="action-button layer-button"
          onClick={onSendBackward}
          disabled={selectedCount === 0}
          title="Send Backward"
        >
          ⬇️ Backward
        </button>
        <button
          className="action-button layer-button"
          onClick={onSendToBack}
          disabled={selectedCount === 0}
          title="Send to Back"
        >
          ⬇️⬇️ To Back
        </button>
      </div>

      {selectedCount > 1 && (
        <div className="selection-info">
          <p>
            <strong>{selectedCount} shapes selected</strong>
            <br />
            <small>Actions will apply to all selected shapes</small>
          </p>
        </div>
      )}
    </div>
  );
}

export default ShapeActions;
