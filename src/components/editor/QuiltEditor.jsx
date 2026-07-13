import { useMemo, useRef, useState } from "react";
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
      flipHorizontal,
      flipVertical,
    }),
    [
      fillDragMode,
      selectedShape,
      selectedIds,
      canUndo,
      copiedShapes,
      pathEditMode,
      pathAddMode,
      togglePathEdit,
      toggleAddPath,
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
    ],
  );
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

  const selectedPathShape =
    (pathEditMode || pathAddMode) && selectedShape?.type === "path"
      ? selectedShape
      : null;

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
    <div className="editor-container">
      <EditorHeader
        canvasWidth={canvasWidth}
        canvasHeight={canvasHeight}
        gridMode={gridMode}
        snapToGrid={snapToGrid}
        showCenterGuides={showCenterGuides}
        hasShapes={shapes.length > 0}
        onWidthChange={handleWidthChange}
        onHeightChange={handleHeightChange}
        onGridModeToggle={cycleGridMode}
        onSnapToggle={toggleSnapToGrid}
        onToggleCenterGuides={toggleCenterGuides}
        onSaveDesign={openDesignForm}
        isSaving={isSaving}
        saveMessage={saveMessage}
      />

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

      <EditorProvider value={editorContextValue}>
        <div className="editor-main" onMouseDown={handleEditorMouseDown}>
          <Toolbar onAddShape={addShapeAndSelect} />

          <EditorCanvas
            stageRef={stageRef}
            canvasWidth={canvasWidth}
            canvasHeight={canvasHeight}
            gridMode={gridMode}
            showCenterGuides={showCenterGuides}
            shapes={shapes}
            selectedIds={selectedIds}
            transformingIds={transformingIds}
            selectedShape={selectedShape}
            shapeRefs={shapeRefs}
            handleSelect={handleSelect}
            handleDoubleClick={handleDoubleClick}
            handleDeselect={handleDeselect}
            handleDragMove={handleDragMove}
            handleDragEnd={handleDragEnd}
            handleTransformEnd={handleTransformEnd}
            handleTransformStart={handleTransformStart}
            handleTransformEndCursor={handleTransformEndCursor}
            handleGroupDragEnd={handleGroupDragEnd}
            handleGroupTransformEnd={handleGroupTransformEnd}
            transformerRef={transformerRef}
            groupRef={groupRef}
            pathEditMode={pathEditMode}
            pathAddMode={pathAddMode}
            selectedPathShape={selectedPathShape}
            updateShapeById={updateShapeById}
          />

          <EditorSidebar />
        </div>
      </EditorProvider>
    </div>
  );
}

export default QuiltEditor;
