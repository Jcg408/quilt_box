import { useBlockEditorContext } from "../../contexts/BlockEditorContext.jsx";
import { Stage, Layer, Transformer, Group, Line } from "react-konva";
import { ShapeRenderer } from "./ShapeRenderer";
import PathAnchorEditor from "./PathAnchorEditor";
import GridRenderer from "./GridRenderer";
import { TRANSFORMER_CONFIG } from "../../utils/constants.js";
import { useBoardViewportPan } from "../../hooks/useBoardViewportPan.js";

export default function EditorCanvas({
  stageRef,
  canvasWidth,
  canvasHeight,
  gridMode,
  showCenterGuides,
  shapes,
}) {
  const {
    selectedIds,
    transformingIds,
    selectedShape,
    shapeRefs,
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
    transformerRef,
    groupRef,
    pathEditMode,
    pathAddMode,
    updateShapeById,
    fillDragMode,
    saveMessage,
    zoom,
  } = useBlockEditorContext();

  const { viewportRef, stagePosition, canPan, handleStageDragEnd } = useBoardViewportPan({
    canvasWidth,
    canvasHeight,
    zoom,
    pathEditMode,
    transformingIds,
    selectedIds,
  });

  const selectedPathShape =
    (pathEditMode || pathAddMode) && selectedShape?.type === "path" ? selectedShape : null;

  return (
    <div className="canvas-area" ref={viewportRef}>
      {saveMessage && (
        <div
          className={`save-status-banner ${
            saveMessage?.startsWith("Save failed") ? "error" : "success"
          }`}
          role="status"
        >
          {saveMessage}
        </div>
      )}

      <div className="grid-legend">
        <div className="legend-item">
          <span className="legend-label">Dot spacing</span>
          <span className="legend-value">0.25&quot;</span>
        </div>
        <div className="legend-item">
          <span className="legend-label">Small square</span>
          <span className="legend-value">0.5&quot; × 0.5&quot;</span>
        </div>
        <div className="legend-item">
          <span className="legend-label">Large square</span>
          <span className="legend-value">1&quot; × 1&quot;</span>
        </div>
      </div>

      <div className="canvas-wrapper">
        <Stage
          ref={stageRef}
          width={canvasWidth}
          height={canvasHeight}
          scale={{ x: zoom, y: zoom }}
          x={stagePosition.x}
          y={stagePosition.y}
          draggable={canPan && !pathEditMode && transformingIds.length === 0}
          className="konva-stage"
          onMouseDown={handleDeselect}
          onTouchStart={handleDeselect}
          onDragEnd={handleStageDragEnd}
        >
          <Layer>
            <GridRenderer
              canvasWidth={canvasWidth}
              canvasHeight={canvasHeight}
              gridMode={gridMode}
            />

            {showCenterGuides && (
              <>
                <Line
                  points={[canvasWidth / 2, 0, canvasWidth / 2, canvasHeight]}
                  stroke="#00a802"
                  dash={[8, 6]}
                  strokeWidth={1}
                  opacity={1}
                />
                <Line
                  points={[0, canvasHeight / 2, canvasWidth, canvasHeight / 2]}
                  stroke="#00a802"
                  dash={[8, 6]}
                  strokeWidth={2}
                  opacity={1}
                />
              </>
            )}

            {shapes.map((shape) => {
              const isTransforming = transformingIds.includes(shape.id);

              if (isTransforming && transformingIds.length > 1) {
                return null;
              }

              return (
                <ShapeRenderer
                  key={shape.id}
                  shape={shape}
                  isSelected={selectedIds.includes(shape.id)}
                  selectedIds={selectedIds}
                  transformingIds={transformingIds}
                  shapeRefsRef={shapeRefs}
                  canvasWidth={canvasWidth}
                  canvasHeight={canvasHeight}
                  handleSelect={handleSelect}
                  handleDoubleClick={handleDoubleClick}
                  handleDragMove={handleDragMove}
                  handleDragEnd={handleDragEnd}
                  handleTransformEnd={handleTransformEnd}
                  updateShapeById={updateShapeById}
                  fillDragMode={fillDragMode}
                />
              );
            })}

            {!pathEditMode && transformingIds.length > 1 && (
              <Group
                ref={groupRef}
                draggable
                onDragEnd={(e) => {
                  handleGroupDragEnd(transformingIds, e.target, shapeRefs);
                }}
                onTransformEnd={(e) => {
                  handleGroupTransformEnd(transformingIds, e.target, shapeRefs);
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
                      shapeRefsRef={shapeRefs}
                      canvasWidth={canvasWidth}
                      canvasHeight={canvasHeight}
                      handleSelect={handleSelect}
                      handleDoubleClick={handleDoubleClick}
                      handleDragMove={() => {}}
                      handleDragEnd={() => {}}
                      handleTransformEnd={() => {}}
                      updateShapeById={updateShapeById}
                      inGroup={true}
                    />
                  ))}
              </Group>
            )}

            {!pathEditMode && transformingIds.length > 0 && (
              <Transformer
                key={
                  transformingIds.length === 1 && selectedShape
                    ? `transformer-${selectedShape.id}-${selectedShape.aspectRatioLocked}`
                    : `group-transformer`
                }
                ref={transformerRef}
                anchorSize={TRANSFORMER_CONFIG.anchorSize}
                anchorCornerRadius={TRANSFORMER_CONFIG.anchorCornerRadius}
                enabledAnchors={
                  selectedShape?.type === "line"
                    ? ["middle-left", "middle-right", "top-center", "bottom-center"]
                    : selectedShape?.aspectRatioLocked === false
                      ? undefined
                      : ["top-left", "top-right", "bottom-left", "bottom-right"]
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
                  transformingIds.length === 1 ? (selectedShape?.aspectRatioLocked ?? true) : true
                }
                onTransformStart={handleTransformStart}
                onTransformEnd={handleTransformEndCursor}
                boundBoxFunc={(oldBox, newBox) => {
                  const minSize = 5;
                  return {
                    ...newBox,
                    width: Math.sign(newBox.width || 1) * Math.max(minSize, Math.abs(newBox.width)),
                    height:
                      Math.sign(newBox.height || 1) * Math.max(minSize, Math.abs(newBox.height)),
                  };
                }}
              />
            )}

            {selectedPathShape && (
              <PathAnchorEditor
                pathShape={selectedPathShape}
                onPathUpdate={updateShapeById}
                pathAddMode={pathAddMode}
              />
            )}
          </Layer>
        </Stage>
      </div>
    </div>
  );
}
