import { useRef, useEffect, useState } from "react";
import { Stage, Layer, Transformer, Group } from "react-konva";
import Toolbar from "./Toolbar";
import PropertiesPanel from "./PropertiesPanel";
import { ShapeRenderer } from "./ShapeRenderer";
import PathAnchorEditor from "./PathAnchorEditor";
import CanvasHeader from "./CanvasHeader";
import GridRenderer from "./GridRenderer";
import { TRANSFORMER_CONFIG } from "../utils/constants.js";
import { useCanvasState } from "../hooks/useCanvasState.js";
import { useShapeSelection } from "../hooks/useShapeSelection.js";
import { useShapeOperations } from "../hooks/useShapeOperations.js";
import { useKeyboardShortcuts } from "../hooks/useKeyboardShortcuts.js";
import "../styles/QuiltEditor.css";

function QuiltEditor() {
  // Path editing mode state
  const [pathEditMode, setPathEditMode] = useState(false);
  const [pathAddMode, setPathAddMode] = useState(false);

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
    convertToPath,
    handleDragMove,
    handleDragEnd,
    handleTransformEnd,
    handleGroupDragEnd,
    handleGroupTransformEnd,
  } = useShapeOperations(clearSelection);

  const transformerRef = useRef(null);
  const groupRef = useRef(null);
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

  const enterPathMode = (newMode) => {
    if (selectedIds.length !== 1) return;

    const selectedShape = shapes.find((s) => s.id === selectedIds[0]);
    if (!selectedShape) return;

    const setModes = () => {
      setPathEditMode(newMode === "edit");
      setPathAddMode(newMode === "add");
    };

    if (selectedShape.type !== "path") {
      convertToPath(selectedIds, setSelectedIds);
      setTimeout(() => setModes(), 0);
    } else {
      setModes();
    }

    exitTransform();
  };

  const togglePathEdit = () => {
    if (pathEditMode) {
      setPathEditMode(false);
    } else {
      setPathAddMode(false);
      enterPathMode("edit");
    }
  };

  const toggleAddPath = () => {
    if (pathAddMode) {
      setPathAddMode(false);
    } else {
      setPathEditMode(false);
      enterPathMode("add");
    }
  };

  const handleUndo = () => {
    undo();
    setPathEditMode(false);
    setPathAddMode(false);
  };

  // Keyboard shortcuts
  useKeyboardShortcuts({
    shapes,
    selectedIds,
    copiedShapes,
    pathEditMode,
    onDelete: () => deleteSelected(selectedIds),
    onCopy: () => copySelected(selectedIds),
    onPaste: () => paste(setSelectedIds),
    onUndo: handleUndo,
    onSelectAll: () => selectAll(shapes),
    onEscape: exitTransform,
    onEnter: enterTransform,
    onMove: (dx, dy) => moveSelected(selectedIds, dx, dy),
  });

  // Update transformer when transforming IDs change
  useEffect(() => {
    if (transformingIds.length > 0 && transformerRef.current) {
      if (transformingIds.length > 1 && groupRef.current) {
        // Multi-selection: attach transformer to group
        transformerRef.current.nodes([groupRef.current]);
        transformerRef.current.getLayer().batchDraw();
      } else {
        // Single selection: attach to individual shape
        const transformingNodes = transformingIds
          .map((id) => shapeRefs.current[id])
          .filter((node) => node);
        if (transformingNodes.length > 0) {
          transformerRef.current.nodes(transformingNodes);
          transformerRef.current.getLayer().batchDraw();
        }
      }
    }
  }, [transformingIds]);

  const selectedShape =
    selectedIds.length === 1
      ? shapes.find((s) => s.id === selectedIds[0])
      : null;

  useEffect(() => {
    if (!selectedShape && (pathEditMode || pathAddMode)) {
      setPathEditMode(false);
      setPathAddMode(false);
    }

    if (selectedShape?.type !== "path" && (pathEditMode || pathAddMode)) {
      setPathEditMode(false);
      setPathAddMode(false);
    }
  }, [selectedShape, pathEditMode, pathAddMode]);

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
          onPaste={() => paste(setSelectedIds)}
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
