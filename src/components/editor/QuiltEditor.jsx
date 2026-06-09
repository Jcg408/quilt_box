import { useRef } from "react";
import { Stage, Layer, Transformer, Group } from "react-konva";
import Toolbar from "./Toolbar";
import PropertiesPanel from "./PropertiesPanel";
import { ShapeRenderer } from "./ShapeRenderer";
import PathAnchorEditor from "./PathAnchorEditor";
import CanvasHeader from "./CanvasHeader";
import BlockDesignForm from "./BlockDesignForm";
import GridRenderer from "./GridRenderer";
import { TRANSFORMER_CONFIG } from "../../utils/constants.js";
import { useQuiltEditor } from "../../hooks/useQuiltEditor.js";
import "../../styles/QuiltEditor.css";

function QuiltEditor() {
  const stageRef = useRef(null);

  const {
    canvasWidth,
    canvasHeight,
    gridMode,
    handleWidthChange,
    handleHeightChange,
    cycleGridMode,
    shapes,
    copiedShapes,
    canUndo,
    pathEditMode,
    pathAddMode,
    selectedIds,
    transformingIds,
    selectedShape,
    transformerRef,
    groupRef,
    shapeRefs,
    addShapeAndSelect,
    updateShapeById,
    deleteSelected,
    copySelected,
    pasteShapes,
    handleUndo,
    flipHorizontal,
    flipVertical,
    bringToFront,
    sendToBack,
    bringForward,
    sendBackward,
    handleSelect,
    handleDoubleClick,
    handleDeselect,
    handleTransformStart,
    handleTransformEndCursor,
    handleDragMove,
    handleDragEnd,
    handleTransformEnd,
    handleGroupDragEnd,
    handleGroupTransformEnd,
    togglePathEdit,
    toggleAddPath,
    exitTransform,
    enterTransform,
    clearSelection,
    currentDesignId,
    currentDesignName,
    designFormValues,
    setDesignFormValues,
    isDesignFormOpen,
    openDesignForm,
    closeDesignForm,
    isDesignFormValid,
    isSaving,
    saveMessage,
    saveDesign,
    isLoadingDesign,
    loadError,
  } = useQuiltEditor(stageRef);

  return (
    <div className="editor-container">
      <CanvasHeader
        canvasWidth={canvasWidth}
        canvasHeight={canvasHeight}
        gridMode={gridMode}
        onWidthChange={handleWidthChange}
        onHeightChange={handleHeightChange}
        onGridModeToggle={cycleGridMode}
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
            await saveDesign(values);
            closeDesignForm();
          }}
          onClose={closeDesignForm}
          isSaving={isSaving}
          isValid={isDesignFormValid}
          errorMessage={
            saveMessage?.startsWith("Save failed") ? saveMessage : null
          }
        />
      )}

      <div
        className="editor-main"
        onMouseDown={(e) => {
          // Deselect when clicking on the background (not on canvas, toolbar, or properties panel)
          const isCanvasClick =
            e.target.closest(".konva-stage") || e.target.tagName === "CANVAS";
          const isToolbarClick = e.target.closest(".toolbar");
          const isPropertiesPanelClick = e.target.closest(".properties-panel");

          if (!isCanvasClick && !isToolbarClick && !isPropertiesPanelClick) {
            clearSelection();
          }
        }}
      >
        <Toolbar onAddShape={addShapeAndSelect} />

        <div className="canvas-area">
          <div className="canvas-wrapper">
            <Stage
              ref={stageRef}
              width={canvasWidth}
              height={canvasHeight}
              className="konva-stage"
              onMouseDown={handleDeselect}
              onTouchStart={handleDeselect}
            >
              <Layer>
                {/* Grid lines */}
                <GridRenderer
                  canvasWidth={canvasWidth}
                  canvasHeight={canvasHeight}
                  gridMode={gridMode}
                />

                {/* Shapes - render differently based on transform state */}
                {shapes.map((shape) => {
                  const isTransforming = transformingIds.includes(shape.id);

                  // Skip shapes that are in multi-transform group (will be rendered inside Group below)
                  if (isTransforming && transformingIds.length > 1) {
                    return null;
                  }

                  // Render single shapes and non-transforming shapes directly
                  return (
                    <ShapeRenderer
                      key={shape.id}
                      shape={shape}
                      isSelected={selectedIds.includes(shape.id)}
                      selectedIds={selectedIds}
                      transformingIds={transformingIds}
                      shapeRefs={shapeRefs}
                      canvasWidth={canvasWidth}
                      canvasHeight={canvasHeight}
                      handleSelect={handleSelect}
                      handleDoubleClick={handleDoubleClick}
                      handleDragMove={handleDragMove}
                      handleDragEnd={handleDragEnd}
                      handleTransformEnd={handleTransformEnd}
                    />
                  );
                })}

                {/* Multi-selection Group (for dragging/transforming multiple shapes together) */}
                {!pathEditMode && transformingIds.length > 1 && (
                  <Group
                    ref={groupRef}
                    draggable
                    onDragEnd={(e) => {
                      handleGroupDragEnd(transformingIds, e.target, shapeRefs);
                    }}
                    onTransformEnd={(e) => {
                      handleGroupTransformEnd(
                        transformingIds,
                        e.target,
                        shapeRefs,
                      );
                    }}
                  >
                    {shapes
                      .filter((shape) => transformingIds.includes(shape.id))
                      .map((shape) => (
                        <ShapeRenderer
                          key={shape.id}
                          shape={shape}
                          isSelected={true}
                          selectedIds={selectedIds}
                          transformingIds={transformingIds}
                          shapeRefs={shapeRefs}
                          canvasWidth={canvasWidth}
                          canvasHeight={canvasHeight}
                          handleSelect={handleSelect}
                          handleDoubleClick={handleDoubleClick}
                          handleDragMove={() => {}} // Group handles dragging
                          handleDragEnd={() => {}} // Group handles drag end
                          handleTransformEnd={() => {}} // Group handles transform
                          inGroup={true}
                        />
                      ))}
                  </Group>
                )}

                {/* Transformer for regular shapes (not in path edit mode) */}
                {!pathEditMode && transformingIds.length > 0 && (
                  <Transformer
                    ref={transformerRef}
                    anchorSize={TRANSFORMER_CONFIG.anchorSize}
                    anchorCornerRadius={TRANSFORMER_CONFIG.anchorCornerRadius}
                    enabledAnchors={
                      selectedShape?.type === "line"
                        ? [
                            "middle-left",
                            "middle-right",
                            "top-center",
                            "bottom-center",
                          ]
                        : undefined
                    }
                    rotateAnchorOffset={TRANSFORMER_CONFIG.rotateAnchorOffset}
                    rotationSnaps={TRANSFORMER_CONFIG.rotationSnaps}
                    borderStroke={TRANSFORMER_CONFIG.borderStroke}
                    borderStrokeWidth={TRANSFORMER_CONFIG.borderStrokeWidth}
                    anchorStroke={TRANSFORMER_CONFIG.anchorStroke}
                    anchorFill={TRANSFORMER_CONFIG.anchorFill}
                    anchorStrokeWidth={TRANSFORMER_CONFIG.anchorStrokeWidth}
                    rotateAnchorCursor="grabbing"
                    keepRatio={
                      transformingIds.length === 1
                        ? (selectedShape?.aspectRatioLocked ?? true)
                        : true
                    }
                    onTransformStart={handleTransformStart}
                    onTransformEnd={handleTransformEndCursor}
                    boundBoxFunc={(oldBox, newBox) => {
                      const minSize = 5;
                      newBox.width =
                        Math.sign(newBox.width || 1) *
                        Math.max(minSize, Math.abs(newBox.width));
                      newBox.height =
                        Math.sign(newBox.height || 1) *
                        Math.max(minSize, Math.abs(newBox.height));
                      return newBox;
                    }}
                  />
                )}

                {/* Path Editor for editing anchor points */}
                {(pathEditMode || pathAddMode) &&
                  selectedIds.length === 1 &&
                  (() => {
                    const selectedShape = shapes.find(
                      (s) => s.id === selectedIds[0],
                    );
                    return selectedShape?.type === "path" ? (
                      <PathAnchorEditor
                        pathShape={selectedShape}
                        onPathUpdate={updateShapeById}
                        pathAddMode={pathAddMode}
                      />
                    ) : null;
                  })()}
              </Layer>
            </Stage>
          </div>
        </div>

        <PropertiesPanel
          selectedShape={
            selectedIds.length === 1
              ? shapes.find((s) => s.id === selectedIds[0])
              : null
          }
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
        />
      </div>
    </div>
  );
}

export default QuiltEditor;
