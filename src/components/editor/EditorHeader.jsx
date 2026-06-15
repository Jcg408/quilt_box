import CanvasHeader from "./CanvasHeader";

export default function EditorHeader({
  canvasWidth,
  canvasHeight,
  gridMode,
  snapToGrid,
  onWidthChange,
  onHeightChange,
  onGridModeToggle,
  onSnapToggle,
  onSaveDesign,
  isSaving,
  saveMessage,
}) {
  return (
    <div className="editor-topbar">
      <CanvasHeader
        canvasWidth={canvasWidth}
        canvasHeight={canvasHeight}
        gridMode={gridMode}
        snapToGrid={snapToGrid}
        onWidthChange={onWidthChange}
        onHeightChange={onHeightChange}
        onGridModeToggle={onGridModeToggle}
        onSnapToggle={onSnapToggle}
        onSaveDesign={onSaveDesign}
        isSaving={isSaving}
        saveMessage={saveMessage}
      />
    </div>
  );
}
