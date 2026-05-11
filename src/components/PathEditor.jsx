import { Circle, Group } from "react-konva";
import { useState, useEffect } from "react";
import {
  parsePathData,
  extractAnchorPoints,
  updateCommandsFromAnchors,
  commandsToPathData,
  deleteAnchorPoint,
} from "../utils/pathHelpers.js";

/**
 * PathEditor - Displays and manages anchor points for path editing
 *
 * @param {object} pathShape - Path shape object being edited
 * @param {function} onPathUpdate - Callback when path is modified
 */
function PathEditor({ pathShape, onPathUpdate }) {
  const [selectedAnchorId, setSelectedAnchorId] = useState(null);

  if (!pathShape || pathShape.type !== "path") {
    return null;
  }

  // Parse the path data into commands and extract anchor points
  const commands = parsePathData(pathShape.data);
  const anchors = extractAnchorPoints(commands);

  /**
   * Handle anchor point drag
   */
  const handleAnchorDrag = (anchorId, newX, newY) => {
    // Find the anchor being dragged
    const updatedAnchors = anchors.map((anchor) => {
      if (anchor.id === anchorId) {
        return { ...anchor, x: newX, y: newY };
      }
      return anchor;
    });

    // Update the path commands with new anchor positions
    const updatedCommands = updateCommandsFromAnchors(commands, updatedAnchors);

    // Convert back to SVG path data
    const newPathData = commandsToPathData(updatedCommands);

    // Update the shape
    onPathUpdate(pathShape.id, { data: newPathData });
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
   * Handle anchor point deletion
   */
  const handleAnchorDelete = (anchorId) => {
    // Delete the anchor point from the path
    const updatedCommands = deleteAnchorPoint(commands, anchorId);

    if (!updatedCommands) {
      // Deletion not allowed (logged in deleteAnchorPoint function)
      return;
    }

    // Convert back to SVG path data
    const newPathData = commandsToPathData(updatedCommands);

    // Update the shape
    onPathUpdate(pathShape.id, { data: newPathData });

    // Clear selection after delete
    setSelectedAnchorId(null);
  };

  /**
   * Keyboard event handler for Delete/Backspace and Escape
   */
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
  }, [selectedAnchorId, commands]);

  return (
    <Group
      x={pathShape.x}
      y={pathShape.y}
      rotation={pathShape.rotation}
      scaleX={pathShape.scaleX}
      scaleY={pathShape.scaleY}
    >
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

export default PathEditor;
