import { useRef, useEffect } from "react";
import { Stage, Layer, Transformer } from "react-konva";
import Toolbar from "./Toolbar";
import PropertiesPanel from "./PropertiesPanel";
import { ShapeRenderer } from "./ShapeRenderer";
import CanvasHeader from "./CanvasHeader";
import GridRenderer from "./GridRenderer";
import { TRANSFORMER_CONFIG } from "../utils/constants.js";
import { useCanvasState } from "../hooks/useCanvasState.js";
import { useShapeSelection } from "../hooks/useShapeSelection.js";
import { useShapeOperations } from "../hooks/useShapeOperations.js";
import { useKeyboardShortcuts } from "../hooks/useKeyboardShortcuts.js";
import "../styles/QuiltEditor.css";

function QuiltEditor() {
  // Canvas state
  const {
    canvasWidth,
    canvasHeight,
    gridMode,
    handleWidthChange,
    handleHeightChange,
    cycleGridMode,
  } = useCanvasState();

  // Selection state
  const {
    selectedIds,
    transformingIds,
    handleSelect,
    handleDoubleClick,
    handleDeselect,
    selectAll,
    exitTransform,
    enterTransform,
    clearSelection,
    setSelectedIds,
  } = useShapeSelection();

  // Shape operations
  const {
    shapes,
    copiedShapes,
    canUndo,
    addShape,
    updateShapeById,
    deleteSelected,
    copySelected,
    paste,
    undo,
    flipHorizontal,
    flipVertical,
    bringToFront,
    sendToBack,
    bringForward,
    sendBackward,
    moveSelected,
    handleDragEnd,
    handleTransformEnd,
  } = useShapeOperations(clearSelection);

  const transformerRef = useRef(null);
  const shapeRefs = useRef({});

  // Handle cursor changes during rotation
  const handleTransformStart = (e) => {
    if (transformerRef.current) {
      const anchorName = transformerRef.current.getActiveAnchor();
      if (anchorName === "rotater") {
        const container = e.target.getStage().container();
        container.style.cursor = "grabbing";
      }
    }
  };

  const handleTransformEndCursor = (e) => {
    const container = e.target.getStage().container();
    container.style.cursor = "default";
  };

  // Keyboard shortcuts
  useKeyboardShortcuts({
    shapes,
    selectedIds,
    copiedShapes,
    onDelete: () => deleteSelected(selectedIds),
    onCopy: () => copySelected(selectedIds),
    onPaste: () => paste(setSelectedIds),
    onSelectAll: () => selectAll(shapes),
    onEscape: exitTransform,
    onEnter: enterTransform,
    onMove: (dx, dy) => moveSelected(selectedIds, dx, dy),
  });

  // Update transformer when transforming IDs change
  useEffect(() => {
    if (transformingIds.length > 0 && transformerRef.current) {
      const transformingNodes = transformingIds
        .map((id) => shapeRefs.current[id])
        .filter((node) => node);
      if (transformingNodes.length > 0) {
        transformerRef.current.nodes(transformingNodes);
        transformerRef.current.getLayer().batchDraw();
      }
    }
  }, [transformingIds]);

  return (
    <div className="editor-container">
      <CanvasHeader
        canvasWidth={canvasWidth}
        canvasHeight={canvasHeight}
        gridMode={gridMode}
        onWidthChange={handleWidthChange}
        onHeightChange={handleHeightChange}
        onGridModeToggle={cycleGridMode}
      />

      <div className="editor-main">
        <Toolbar onAddShape={addShape} />

        <div className="canvas-area">
          <div className="canvas-wrapper">
            <Stage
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

                {/* Shapes */}
                {shapes.map((shape) => (
                  <ShapeRenderer
                    key={shape.id}
                    shape={shape}
                    isSelected={selectedIds.includes(shape.id)}
                    selectedIds={selectedIds}
                    transformingIds={transformingIds}
                    shapeRefs={shapeRefs}
                    handleSelect={handleSelect}
                    handleDoubleClick={handleDoubleClick}
                    handleDragEnd={handleDragEnd}
                    handleTransformEnd={handleTransformEnd}
                  />
                ))}
                {transformingIds.length > 0 && (
                  <Transformer
                    ref={transformerRef}
                    anchorSize={TRANSFORMER_CONFIG.anchorSize}
                    anchorCornerRadius={TRANSFORMER_CONFIG.anchorCornerRadius}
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
                        ? (shapes.find((s) => s.id === transformingIds[0])
                            ?.aspectRatioLocked ?? true)
                        : true
                    }
                    onTransformStart={handleTransformStart}
                    onTransformEnd={handleTransformEndCursor}
                    boundBoxFunc={(oldBox, newBox) => {
                      // Limit resize to prevent shapes from becoming too small
                      if (newBox.width < 5 || newBox.height < 5) {
                        return oldBox;
                      }
                      return newBox;
                    }}
                  />
                )}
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
          onUndo={undo}
          onCopy={() => copySelected(selectedIds)}
          onPaste={() => paste(setSelectedIds)}
          onDelete={() => deleteSelected(selectedIds)}
          onBringToFront={() => bringToFront(selectedIds)}
          onSendToBack={() => sendToBack(selectedIds)}
          onBringForward={() => bringForward(selectedIds)}
          onSendBackward={() => sendBackward(selectedIds)}
          onFlipHorizontal={() => flipHorizontal(selectedIds)}
          onFlipVertical={() => flipVertical(selectedIds)}
          canUndo={canUndo}
          canPaste={copiedShapes.length > 0}
        />
      </div>
    </div>
  );
}

export default QuiltEditor;
