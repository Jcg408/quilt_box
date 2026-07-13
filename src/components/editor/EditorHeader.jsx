import { useEditorContext } from "../../contexts/EditorContext.jsx";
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
    openDesignForm,
    isSaving,
    saveMessage,
  } = useEditorContext();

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
        saveMessage={saveMessage}
      />
    </div>
  );
}
