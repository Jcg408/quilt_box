import { Circle, Group, Path, Text } from "react-konva";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  parsePathData,
  extractAnchorPoints,
  updateCommandsFromAnchors,
  commandsToPathData,
  addAnchorPointAtPosition,
  deleteAnchorPoint,
  isValidPathData,
} from "../../utils/pathHelpers.js";

/**
 * PathAnchorEditor - Displays and manages anchor points for path editing
 *
 * @param {object} pathShape - Path shape object being edited
 * @param {function} onPathUpdate - Callback when path is modified
 */
function PathAnchorEditor({ pathShape, onPathUpdate, pathAddMode = false }) {
  const isValidPathShape = pathShape?.type === "path";
  const [selectedAnchorId, setSelectedAnchorId] = useState(null);
  const pathData = pathShape?.data ?? "";
  const pathShapeId = pathShape?.id;
  const isDev = typeof import.meta !== "undefined" && import.meta?.env?.DEV;

  const pathError = useMemo(() => {
    return isValidPathShape && !isValidPathData(pathData)
      ? `Invalid SVG path data for pathShape id=${pathShape?.id}`
      : null;
  }, [isValidPathShape, pathData, pathShape?.id]);

  const commands = useMemo(
    () => (pathError ? [] : parsePathData(pathData)),
    [pathError, pathData],
  );

  const anchors = useMemo(
    () => (pathError ? [] : extractAnchorPoints(commands)),
    [pathError, commands],
  );

  const handleAnchorDelete = useCallback(
    (anchorId) => {
      if (pathError) return;

      const updatedCommands = deleteAnchorPoint(commands, anchorId);
      if (!updatedCommands) return;

      const newPathData = commandsToPathData(updatedCommands);
      onPathUpdate(pathShapeId, { data: newPathData });
      setSelectedAnchorId(null);
    },
    [commands, onPathUpdate, pathError, pathShapeId],
  );

  useEffect(() => {
    if (!pathError || !isDev) return;

    console.error("PathAnchorEditor:", pathError, {
      pathShape,
      pathData,
    });
  }, [pathError, pathShape, pathData, isDev]);

  /**
   * Handle anchor point drag
   */
  const applyAnchorUpdate = (anchorId, newX, newY, saveHistory) => {
    const updatedAnchors = anchors.map((anchor) =>
      anchor.id === anchorId ? { ...anchor, x: newX, y: newY } : anchor,
    );

    const updatedCommands = updateCommandsFromAnchors(commands, updatedAnchors);
    const newPathData = commandsToPathData(updatedCommands);
    onPathUpdate(pathShape.id, { data: newPathData }, { saveHistory });
  };

  const handleAnchorDrag = (anchorId, newX, newY) => {
    applyAnchorUpdate(anchorId, newX, newY, false);
  };

  const handleAnchorDragEnd = (anchorId, e) => {
    const node = e.target;
    applyAnchorUpdate(anchorId, node.x(), node.y(), true);
  };

  /**
   * Handle anchor selection (click)
   */
  const handleAnchorClick = (anchorId, isControl) => {
    if (!isControl) {
      // Toggle selection
      setSelectedAnchorId(anchorId === selectedAnchorId ? null : anchorId);
    }
  };

  /**
   * Handle anchor point addition
   */

  const handlePathClick = (e) => {
    if (!pathAddMode || pathError) return;

    e.cancelBubble = true;
    const stage = e.target.getStage();
    const pointerPos = stage.getPointerPosition();
    if (!pointerPos) return;

    const transform = e.target.getAbsoluteTransform();
    const localPoint = transform.copy().invert().point(pointerPos);
    const updatedCommands = addAnchorPointAtPosition(
      commands,
      localPoint.x,
      localPoint.y,
    );
    if (!updatedCommands) return;

    const newPathData = commandsToPathData(updatedCommands);
    onPathUpdate(pathShapeId, { data: newPathData });

    const newAnchors = extractAnchorPoints(updatedCommands);
    const addedAnchor = newAnchors.find(
      (anchor) =>
        !anchor.isControl &&
        Math.abs(anchor.x - localPoint.x) < 0.001 &&
        Math.abs(anchor.y - localPoint.y) < 0.001,
    );

    if (addedAnchor) {
      setSelectedAnchorId(addedAnchor.id);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.key === "Delete" || e.key === "Backspace") && selectedAnchorId) {
        e.preventDefault();
        handleAnchorDelete(selectedAnchorId);
      }
      // Escape to deselect
      if (e.key === "Escape") {
        setSelectedAnchorId(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedAnchorId, handleAnchorDelete]);

  return (
    <Group
      x={pathShape.x}
      y={pathShape.y}
      rotation={pathShape.rotation}
      scaleX={pathShape.scaleX}
      scaleY={pathShape.scaleY}
    >
      {pathAddMode && !pathError && (
        <Path
          data={pathShape.data}
          fill="transparent"
          stroke="transparent"
          strokeWidth={pathShape.strokeWidth || 1}
          hitStrokeWidth={20}
          onClick={handlePathClick}
          onTap={handlePathClick}
          onMouseEnter={(e) => {
            const container = e.target.getStage().container();
            container.style.cursor = "copy";
          }}
          onMouseLeave={(e) => {
            const container = e.target.getStage().container();
            container.style.cursor = "default";
          }}
        />
      )}
      {pathError && (
        <Text
          x={0}
          y={0}
          text={pathError}
          fill="#ff4d4f"
          fontSize={14}
          fontStyle="bold"
        />
      )}
      {anchors.map((anchor) => {
        // Different styling for control points vs regular anchors
        const isControl = anchor.isControl;
        const isSelected = selectedAnchorId === anchor.id;
        const anchorRadius = isControl ? 3 : 4;
        // Color scheme: teal for selected, red for bezier control points (curve handles), blue for regular anchors
        const anchorFill = isSelected
          ? "#63c9b4"
          : isControl
            ? "#ff6b6b"
            : "#0c4d70";
        const anchorStroke = isSelected ? "#63c9b4" : "#ffffff";
        const anchorStrokeWidth = isSelected ? 2 : 1;

        return (
          // These are anchor handles for path editing.
          <Circle
            key={anchor.id}
            x={anchor.x}
            y={anchor.y}
            radius={anchorRadius}
            fill={anchorFill}
            stroke={anchorStroke}
            strokeWidth={anchorStrokeWidth}
            draggable={true}
            onClick={(e) => {
              e.cancelBubble = true;
              handleAnchorClick(anchor.id, isControl);
            }}
            onTap={(e) => {
              e.cancelBubble = true;
              handleAnchorClick(anchor.id, isControl);
            }}
            onDragMove={(e) => {
              const node = e.target;
              handleAnchorDrag(anchor.id, node.x(), node.y());
            }}
            onDragEnd={(e) => handleAnchorDragEnd(anchor.id, e)}
            onMouseEnter={(e) => {
              const container = e.target.getStage().container();
              container.style.cursor = "pointer";
            }}
            onMouseLeave={(e) => {
              const container = e.target.getStage().container();
              container.style.cursor = "default";
            }}
          />
        );
      })}
    </Group>
  );
}

export default PathAnchorEditor;
