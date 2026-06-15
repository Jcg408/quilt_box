import CanvasHeader from "./CanvasHeader";
import Toolbar from "./Toolbar";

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
  onAddShape,
}) {
  return (
    <div className="editor-header">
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
      <Toolbar onAddShape={onAddShape} />
    </div>
  );
}
