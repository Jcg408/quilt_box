import CanvasHeader from "./CanvasHeader";

export default function EditorHeader({
  canvasWidth,
  canvasHeight,
  gridMode,
  snapToGrid,
  showCenterGuides,
  hasShapes,
  onWidthChange,
  onHeightChange,
  onGridModeToggle,
  onSnapToggle,
  onToggleCenterGuides,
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
        showCenterGuides={showCenterGuides}
        hasShapes={hasShapes}
        onWidthChange={onWidthChange}
        onHeightChange={onHeightChange}
        onGridModeToggle={onGridModeToggle}
        onSnapToggle={onSnapToggle}
        onToggleCenterGuides={onToggleCenterGuides}
        onSaveDesign={onSaveDesign}
        isSaving={isSaving}
        saveMessage={saveMessage}
      />
    </div>
  );
}
