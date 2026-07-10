import PropertiesPanel from "./PropertiesPanel";

export default function EditorSidebar({
  selectedShape,
  selectedIds,
  canUndo,
  copiedShapes,
  updateShapeById,
  handleUndo,
  copySelected,
  pasteShapes,
  deleteSelected,
  bringToFront,
  sendToBack,
  bringForward,
  sendBackward,
  flipHorizontal,
  flipVertical,
  pathEditMode,
  pathAddMode,
  togglePathEdit,
  toggleAddPath,
  fillDragMode,
  onToggleFillDragMode,
}) {
  return (
    <PropertiesPanel
      selectedShape={selectedShape}
      selectedCount={selectedIds.length}
      onUpdateShape={updateShapeById}
      onUndo={handleUndo}
      onCopy={() => copySelected(selectedIds)}
      onPaste={pasteShapes}
      onDelete={() => deleteSelected(selectedIds)}
      onBringToFront={() => bringToFront(selectedIds)}
      onSendToBack={() => sendToBack(selectedIds)}
      onBringForward={() => bringForward(selectedIds)}
      onSendBackward={() => sendBackward(selectedIds)}
      onFlipHorizontal={() => flipHorizontal(selectedIds)}
      onFlipVertical={() => flipVertical(selectedIds)}
      pathEditMode={pathEditMode}
      pathAddMode={pathAddMode}
      onTogglePathEdit={togglePathEdit}
      onAddPath={toggleAddPath}
      canUndo={canUndo}
      canPaste={copiedShapes.length > 0}
      fillDragMode={fillDragMode}
      onToggleFillDragMode={onToggleFillDragMode}
    />
  );
}
