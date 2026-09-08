import { useBlockEditorContext } from "../../contexts/BlockEditorContext.jsx";
import CanvasHeader from "./CanvasHeader";

export default function EditorHeader() {
  const {
    canvasWidth,
    canvasHeight,
    gridMode,
    snapToGrid,
    showCenterGuides,
    hasShapes,
    handleWidthChange,
    handleHeightChange,
    cycleGridMode,
    toggleSnapToGrid,
    toggleCenterGuides,
    onZoomIn,
    onZoomOut,
    openDesignForm,
    isSaving,
    saveMessage,
  } = useBlockEditorContext();

  return (
    <div className="editor-topbar">
      <CanvasHeader
        canvasWidth={canvasWidth}
        canvasHeight={canvasHeight}
        gridMode={gridMode}
        snapToGrid={snapToGrid}
        showCenterGuides={showCenterGuides}
        hasShapes={hasShapes}
        onWidthChange={handleWidthChange}
        onHeightChange={handleHeightChange}
        onGridModeToggle={cycleGridMode}
        onSnapToggle={toggleSnapToGrid}
        onToggleCenterGuides={toggleCenterGuides}
        onSaveDesign={openDesignForm}
        isSaving={isSaving}
        onZoomIn={onZoomIn}
        onZoomOut={onZoomOut}
      />
    </div>
  );
}
