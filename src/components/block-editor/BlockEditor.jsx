import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import EditorHeader from "./EditorHeader";
import BlockDesignForm from "./BlockDesignForm";
import EditorCanvas from "./EditorCanvas";
import EditorSidebar from "./EditorSidebar";
import Toolbar from "./Toolbar";
import { useBlockEditor } from "../../hooks/useBlockEditor.js";
import { BlockEditorProvider } from "../../contexts/BlockEditorContext.jsx";
import "../../styles/BlockEditor.css";

function BlockEditor() {
  const stageRef = useRef(null);
  const [fillDragMode, setFillDragMode] = useState(false);

  const {
    canvas,
    shapes,
    copiedShapes,
    canUndo,
    selection,
    transform,
    pathEditing,
    actions,
    design,
  } = useBlockEditor(stageRef, {
    onSelectionCleared: () => setFillDragMode(false),
  });

  const {
    canvasWidth,
    canvasHeight,
    gridMode,
    snapToGrid,
    showCenterGuides,
    zoom,
    handleWidthChange,
    handleHeightChange,
    cycleGridMode,
    toggleSnapToGrid,
    toggleCenterGuides,
    onZoomIn,
    onZoomOut,
  } = canvas;

  const {
    selectedIds,
    transformingIds,
    selectedShape,
    handleSelect,
    handleDoubleClick,
    handleDeselect,
    clearSelection,
  } = selection;

  const { transformerRef, groupRef, shapeRefs, handleTransformStart, handleTransformEndCursor } =
    transform;

  const { pathEditMode, pathAddMode, togglePathEdit, toggleAddPath, handleUndo } = pathEditing;

  const {
    designFormValues,
    setDesignFormValues,
    isDesignFormOpen,
    openDesignForm,
    closeDesignForm,
    isDesignFormValid,
    validationErrors,
    isSaving,
    saveMessage,
    saveDesign,
    isLoadingDesign,
    loadError,
  } = design;

  const {
    addShapeAndSelect,
    updateShapeById,
    updateShapesByIds,
    deleteSelected,
    copySelected,
    pasteShapes,
    flipHorizontal,
    flipVertical,
    bringToFront,
    sendToBack,
    bringForward,
    sendBackward,
    handleDragMove,
    handleDragEnd,
    handleTransformEnd,
    handleGroupDragEnd,
    handleGroupTransformEnd,
    clearPath,
  } = actions;

  const blockEditorContextValue = useMemo(
    () => ({
      fillDragMode,
      setFillDragMode,
      toggleFillDragMode: (value) =>
        setFillDragMode((prev) => (typeof value === "boolean" ? value : !prev)),
      resetFillDragMode: () => setFillDragMode(false),
      selectedShape,
      selectedIds,
      transformingIds,
      selectedCount: selectedIds.length,
      canUndo,
      canPaste: copiedShapes.length > 0,
      copiedShapes,
      pathEditMode,
      pathAddMode,
      togglePathEdit,
      toggleAddPath,
      updateShapeById,
      onUpdateShape: updateShapeById,
      onUpdateShapesByIds: updateShapesByIds,
      onTogglePathEdit: togglePathEdit,
      onAddPath: toggleAddPath,
      onClearPath: () => clearPath(selectedIds),
      onUndo: handleUndo,
      onCopy: () => copySelected(selectedIds),
      onPaste: pasteShapes,
      onDelete: () => deleteSelected(selectedIds),
      onBringToFront: () => bringToFront(selectedIds),
      onSendToBack: () => sendToBack(selectedIds),
      onBringForward: () => bringForward(selectedIds),
      onSendBackward: () => sendBackward(selectedIds),
      onFlipHorizontal: () => flipHorizontal(selectedIds),
      onFlipVertical: () => flipVertical(selectedIds),
      addShapeAndSelect,
      flipHorizontal,
      flipVertical,
      shapeRefs,
      transformerRef,
      groupRef,
      handleSelect,
      handleDoubleClick,
      handleDeselect,
      handleDragMove,
      handleDragEnd,
      handleTransformEnd,
      handleTransformStart,
      handleTransformEndCursor,
      handleGroupDragEnd,
      handleGroupTransformEnd,
      canvasWidth,
      canvasHeight,
      gridMode,
      snapToGrid,
      showCenterGuides,
      zoom,
      handleWidthChange,
      handleHeightChange,
      cycleGridMode,
      toggleSnapToGrid,
      toggleCenterGuides,
      onZoomIn,
      onZoomOut,
      hasShapes: shapes.length > 0,
      openDesignForm,
      isSaving,
      saveMessage,
    }),
    [
      fillDragMode,
      selectedShape,
      selectedIds,
      transformingIds,
      canUndo,
      copiedShapes,
      pathEditMode,
      pathAddMode,
      togglePathEdit,
      toggleAddPath,
      updateShapeById,
      addShapeAndSelect,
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
      clearPath,
      shapeRefs,
      transformerRef,
      groupRef,
      handleSelect,
      handleDoubleClick,
      handleDeselect,
      handleDragMove,
      handleDragEnd,
      handleTransformEnd,
      handleTransformStart,
      handleTransformEndCursor,
      handleGroupDragEnd,
      handleGroupTransformEnd,
      canvasWidth,
      canvasHeight,
      gridMode,
      snapToGrid,
      showCenterGuides,
      zoom,
      handleWidthChange,
      handleHeightChange,
      cycleGridMode,
      toggleSnapToGrid,
      toggleCenterGuides,
      onZoomIn,
      onZoomOut,
      shapes,
      updateShapesByIds,
      openDesignForm,
      isSaving,
      saveMessage,
    ],
  );

  const navigate = useNavigate();

  const handleEditorMouseDown = (e) => {
    const isCanvasClick = e.target.closest(".konva-stage") || e.target.tagName === "CANVAS";
    const isToolbarClick = e.target.closest(".toolbar");
    const isPropertiesPanelClick = e.target.closest("#properties");

    if (!isCanvasClick && !isToolbarClick && !isPropertiesPanelClick) {
      clearSelection();
    }
  };

  return (
    <BlockEditorProvider value={blockEditorContextValue}>
      <div className="flex flex-col min-h-screen bg-slate-200 ">
        <EditorHeader />

        {isLoadingDesign && (
          <div className="loading-overlay">
            <div className="loading-message">Loading design...</div>
          </div>
        )}

        {loadError && (
          <div className="error-overlay">
            <div className="error-message">
              <strong>Error:</strong> {loadError}
            </div>
          </div>
        )}

        {isDesignFormOpen && (
          <BlockDesignForm
            values={designFormValues}
            onChange={setDesignFormValues}
            onSubmit={async (values) => {
              try {
                await saveDesign(values);
                closeDesignForm();
                navigate("/block-designs");
              } catch {
                // keep the modal open so the user can fix validation issues
              }
            }}
            onClose={closeDesignForm}
            isSaving={isSaving}
            isValid={isDesignFormValid}
            validationErrors={validationErrors}
            errorMessage={saveMessage?.startsWith("Save failed") ? saveMessage : null}
          />
        )}

        <div className="flex flex-1 overflow-hidden items-stretch" onMouseDown={handleEditorMouseDown}>
          <Toolbar />

          <EditorCanvas
            stageRef={stageRef}
            canvasWidth={canvasWidth}
            canvasHeight={canvasHeight}
            gridMode={gridMode}
            showCenterGuides={showCenterGuides}
            shapes={shapes}
          />

          <EditorSidebar />
        </div>
      </div>
    </BlockEditorProvider>
  );
}

export default BlockEditor;
