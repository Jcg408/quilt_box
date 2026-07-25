import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import EditorHeader from "./EditorHeader";
import BlockDesignForm from "./BlockDesignForm";
import EditorCanvas from "./EditorCanvas";
import EditorSidebar from "./EditorSidebar";
import Toolbar from "./Toolbar";
import { useQuiltEditor } from "../../hooks/useQuiltEditor.js";
import { EditorProvider } from "../../contexts/EditorContext.jsx";
import "../../styles/QuiltEditor.css";

function QuiltEditor() {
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
  } = useQuiltEditor(stageRef, {
    onSelectionCleared: () => setFillDragMode(false),
  });

  const {
    canvasWidth,
    canvasHeight,
    gridMode,
    snapToGrid,
    showCenterGuides,
    handleWidthChange,
    handleHeightChange,
    cycleGridMode,
    toggleSnapToGrid,
    toggleCenterGuides,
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

  const {
    transformerRef,
    groupRef,
    shapeRefs,
    handleTransformStart,
    handleTransformEndCursor,
  } = transform;

  const {
    pathEditMode,
    pathAddMode,
    togglePathEdit,
    toggleAddPath,
    handleUndo,
  } = pathEditing;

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
    deleteSelected,
    copySelected,
    pasteShapes,
    flipHorizontal,
    flipVertical,
    bringToFront,
    sendToBack,
    bringForward,
    sendBackward,
    saveCustomShape,
    addCustomShape,
    deleteCustomShape,
    customShapes,
    handleDragMove,
    handleDragEnd,
    handleTransformEnd,
    handleGroupDragEnd,
    handleGroupTransformEnd,
  } = actions;

  const editorContextValue = useMemo(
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
      onTogglePathEdit: togglePathEdit,
      onAddPath: toggleAddPath,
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
      customShapes,
      saveCustomShape,
      addCustomShape,
      deleteCustomShape,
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
      handleWidthChange,
      handleHeightChange,
      cycleGridMode,
      toggleSnapToGrid,
      toggleCenterGuides,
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
      handleWidthChange,
      handleHeightChange,
      cycleGridMode,
      toggleSnapToGrid,
      toggleCenterGuides,
      shapes,
      openDesignForm,
      isSaving,
      saveMessage,
      customShapes,
      saveCustomShape,
      addCustomShape,
      deleteCustomShape,
    ],
  );

  const navigate = useNavigate();

  const handleEditorMouseDown = (e) => {
    const isCanvasClick =
      e.target.closest(".konva-stage") || e.target.tagName === "CANVAS";
    const isToolbarClick = e.target.closest(".toolbar");
    const isPropertiesPanelClick = e.target.closest(".properties-panel");

    if (!isCanvasClick && !isToolbarClick && !isPropertiesPanelClick) {
      clearSelection();
    }
  };

  return (
    <EditorProvider value={editorContextValue}>
      <div className="editor-container">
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
                navigate("/designs");
              } catch {
                // keep the modal open so the user can fix validation issues
              }
            }}
            onClose={closeDesignForm}
            isSaving={isSaving}
            isValid={isDesignFormValid}
            validationErrors={validationErrors}
            errorMessage={
              saveMessage?.startsWith("Save failed") ? saveMessage : null
            }
          />
        )}

        <div className="editor-main" onMouseDown={handleEditorMouseDown}>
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
    </EditorProvider>
  );
}

export default QuiltEditor;
