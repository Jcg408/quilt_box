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

  const blueButton =
    "w-full rounded-xl border border-theme-blue bg-theme-blue px-4 py-3 text-left text-sm font-semibold text-white transition hover:bg-hover-blue disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed";
  const neutralButton =
    "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-left text-sm font-semibold text-slate-900 transition hover:bg-slate-100 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed";
  const activePathButton =
    "w-full rounded-xl border border-theme-blue bg-theme-blue px-4 py-3 text-left text-sm font-semibold text-white transition hover:bg-hover-blue disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed";

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h4 className="mb-2 text-sm font-semibold text-theme-blue border-b border-slate-200 pb-2">
          Edit Actions
        </h4>
        <button className={blueButton} onClick={onUndo} disabled={!canUndo}>
          ↶ Undo
        </button>
        <button
          className={blueButton}
          onClick={onCopy}
          disabled={selectedCount === 0}
          title="Copy selected shape(s) (Cmd/Ctrl+C)"
        >
          📋 Copy
        </button>
        <button
          className={blueButton}
          onClick={onPaste}
          disabled={!canPaste}
          title="Paste shape(s) (Cmd/Ctrl+V)"
        >
          📄 Paste
        </button>
        <button
          className="w-full rounded-xl border border-rose-600 bg-rose-600 px-4 py-3 text-left text-sm font-semibold text-white transition hover:bg-red-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed"
          onClick={onDelete}
          disabled={selectedCount === 0}
          title="Delete selected shape(s)"
        >
          🗑 Delete
        </button>
      </div>

      <div className="space-y-3">
        <h4 className="mb-2 text-sm font-semibold text-theme-blue border-b border-slate-200 pb-2">
          Shape Path Editing
        </h4>
        <button
          className={pathAddMode ? activePathButton : neutralButton}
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
          className={pathEditMode ? activePathButton : neutralButton}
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

      <div className="space-y-3">
        <h4 className="mb-2 text-sm font-semibold text-theme-blue border-b border-slate-200 pb-2">
          Transform
        </h4>
        <button
          className={neutralButton}
          onClick={onFlipHorizontal}
          disabled={selectedCount === 0}
          title="Mirror shape horizontally (left ↔ right)"
        >
          ↔️ Flip Horizontal
        </button>
        <button
          className={neutralButton}
          onClick={onFlipVertical}
          disabled={selectedCount === 0}
          title="Mirror shape vertically (top ↔ bottom)"
        >
          ↕️ Flip Vertical
        </button>
      </div>

      <div className="space-y-3">
        <h4 className="mb-2 text-sm font-semibold text-theme-blue border-b border-slate-200 pb-2">
          Layer Ordering
        </h4>
        <button
          className={neutralButton}
          onClick={onBringToFront}
          disabled={selectedCount === 0}
          title="Bring to Front"
        >
          ⬆️⬆️ To Front
        </button>
        <button
          className={neutralButton}
          onClick={onBringForward}
          disabled={selectedCount === 0}
          title="Bring Forward"
        >
          ⬆️ Forward
        </button>
        <button
          className={neutralButton}
          onClick={onSendBackward}
          disabled={selectedCount === 0}
          title="Send Backward"
        >
          ⬇️ Backward
        </button>
        <button
          className={neutralButton}
          onClick={onSendToBack}
          disabled={selectedCount === 0}
          title="Send to Back"
        >
          ⬇️⬇️ To Back
        </button>
      </div>

      {selectedCount > 1 && (
        <div className="rounded-xl border border-theme-blue bg-slate-100 p-4 text-sm font-semibold text-theme-blue">
          <p>
            <strong>{selectedCount} shapes selected</strong>
            <br />
            <small className="text-slate-600 font-normal">
              Actions will apply to all selected shapes
            </small>
          </p>
        </div>
      )}
    </div>
  );
}

export default ShapeActions;
