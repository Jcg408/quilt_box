import { useState, useRef, useEffect } from "react";
import {
  Stage,
  Layer,
  Rect,
  Circle,
  Wedge,
  RegularPolygon,
  Transformer,
  Line,
} from "react-konva";
import Toolbar from "./Toolbar";
import PropertiesPanel from "./PropertiesPanel";
import "../styles/QuiltEditor.css";

function QuiltEditor() {
  // Scale: 100 pixels = 1 inch (good detail for quilt block design)
  const PIXELS_PER_INCH = 100;

  const [canvasWidth, setCanvasWidth] = useState(400); // 4 inches
  const [canvasHeight, setCanvasHeight] = useState(400); // 4 inches
  const [gridMode, setGridMode] = useState("full"); // "full" | "dots" | "off"

  const [shapes, setShapes] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]); // Changed to array for multiple selection
  const [transformingIds, setTransformingIds] = useState([]); // Shapes currently being transformed
  const [copiedShapes, setCopiedShapes] = useState([]); // Changed to array for multiple shapes
  const [history, setHistory] = useState([[]]);
  const [historyStep, setHistoryStep] = useState(0);

  const transformerRef = useRef(null);
  const shapeRefs = useRef({});

  // Update transformer when transforming IDs change
  useEffect(() => {
    if (transformingIds.length > 0 && transformerRef.current) {
      const transformingNodes = transformingIds
        .map((id) => shapeRefs.current[id])
        .filter((node) => node); // Filter out any undefined nodes
      if (transformingNodes.length > 0) {
        transformerRef.current.nodes(transformingNodes);
        transformerRef.current.getLayer().batchDraw();
      }
    }
  }, [transformingIds]);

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

  // Convert pixels to inches for display
  const widthInInches = canvasWidth / PIXELS_PER_INCH;
  const heightInInches = canvasHeight / PIXELS_PER_INCH;

  const handleWidthChange = (e) => {
    const inches = parseFloat(e.target.value) || 4;
    const clampedInches = Math.max(2, Math.min(24, inches));
    setCanvasWidth(clampedInches * PIXELS_PER_INCH);
  };

  const handleHeightChange = (e) => {
    const inches = parseFloat(e.target.value) || 4;
    const clampedInches = Math.max(2, Math.min(24, inches));
    setCanvasHeight(clampedInches * PIXELS_PER_INCH);
  };

  const cycleGridMode = () => {
    setGridMode((current) => {
      if (current === "full") return "dots";
      if (current === "dots") return "off";
      return "full";
    });
  };

  const getGridButtonText = () => {
    if (gridMode === "full") return "⊞ Grid: All";
    if (gridMode === "dots") return "⊡ Grid: Dots";
    return "⊡ Grid: Off";
  };

  const saveToHistory = (newShapes) => {
    const newHistory = history.slice(0, historyStep + 1);
    newHistory.push(newShapes);
    setHistory(newHistory);
    setHistoryStep(newHistory.length - 1);
  };

  const addShape = (type) => {
    const newShape = {
      id: Date.now(),
      type: type,
      x: 100,
      y: 100,
      fill: "transparent",
      stroke: "#0c4d70",
      strokeWidth: 1,
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
      locked: false, // Add locked property for future position lock feature
      aspectRatioLocked: true, // Lock aspect ratio by default
    };

    // Set dimensions based on type (in pixels, converted from inches)
    if (type === "circle") {
      newShape.radius = 0.5 * PIXELS_PER_INCH; // 0.5 inch radius (1 inch diameter)
    } else if (type === "half-circle" || type === "quarter-circle") {
      newShape.radius = 0.5 * PIXELS_PER_INCH; // 0.5 inch radius
      newShape.angle = type === "half-circle" ? 180 : 90;
    } else if (
      type === "triangle" ||
      type === "hexagon" ||
      type === "pentagon" ||
      type === "octagon"
    ) {
      newShape.radius = 0.5 * PIXELS_PER_INCH; // 0.5 inch radius
      newShape.sides =
        type === "triangle"
          ? 3
          : type === "pentagon"
            ? 5
            : type === "hexagon"
              ? 6
              : 8;
    } else if (type === "parallelogram") {
      newShape.width = 1.5 * PIXELS_PER_INCH;
      newShape.height = 1 * PIXELS_PER_INCH;
      newShape.skewX = 0.524; // 30 degrees in radians
    } else {
      // Both square and rectangle use width/height
      newShape.width =
        type === "square" ? 1 * PIXELS_PER_INCH : 1.5 * PIXELS_PER_INCH;
      newShape.height = 1 * PIXELS_PER_INCH;
    }

    const newShapes = [...shapes, newShape];
    setShapes(newShapes);
    saveToHistory(newShapes);
  };

  const handleUndo = () => {
    if (historyStep > 0) {
      const newStep = historyStep - 1;
      setHistoryStep(newStep);
      setShapes(history[newStep]);
      setSelectedIds([]);
    }
  };

  const handleDelete = () => {
    if (selectedIds.length > 0) {
      const newShapes = shapes.filter(
        (shape) => !selectedIds.includes(shape.id),
      );
      setShapes(newShapes);
      saveToHistory(newShapes);
      setSelectedIds([]);
    }
  };

  const handleUpdateShape = (id, updates) => {
    const newShapes = shapes.map((shape) => {
      if (shape.id === id) {
        return { ...shape, ...updates };
      }
      return shape;
    });
    setShapes(newShapes);
    saveToHistory(newShapes);
  };

  const handleCopy = () => {
    if (selectedIds.length > 0) {
      const shapesToCopy = shapes.filter((shape) =>
        selectedIds.includes(shape.id),
      );
      if (shapesToCopy.length > 0) {
        setCopiedShapes(shapesToCopy);
      }
    }
  };

  const handlePaste = () => {
    if (copiedShapes.length > 0) {
      const now = Date.now();
      const newShapes = copiedShapes.map((copiedShape, index) => ({
        ...copiedShape,
        id: now + index, // Ensure unique IDs
        x: copiedShape.x + 70, // Offset by 70px to avoid overlap
        y: copiedShape.y + 70,
      }));
      const updatedShapes = [...shapes, ...newShapes];
      setShapes(updatedShapes);
      saveToHistory(updatedShapes);
      // Select the newly pasted shapes
      setSelectedIds(newShapes.map((s) => s.id));
    }
  };

  // Layer ordering functions
  const bringToFront = () => {
    if (selectedIds.length === 0) return;
    const selected = shapes.filter((s) => selectedIds.includes(s.id));
    const others = shapes.filter((s) => !selectedIds.includes(s.id));
    const newShapes = [...others, ...selected]; // Selected shapes go to end (top layer)
    setShapes(newShapes);
    saveToHistory(newShapes);
  };

  const sendToBack = () => {
    if (selectedIds.length === 0) return;
    const selected = shapes.filter((s) => selectedIds.includes(s.id));
    const others = shapes.filter((s) => !selectedIds.includes(s.id));
    const newShapes = [...selected, ...others]; // Selected shapes go to start (bottom layer)
    setShapes(newShapes);
    saveToHistory(newShapes);
  };

  const bringForward = () => {
    if (selectedIds.length === 0) return;
    const newShapes = [...shapes];
    // Move each selected shape up by one position if not already at top
    for (let i = newShapes.length - 2; i >= 0; i--) {
      if (selectedIds.includes(newShapes[i].id)) {
        // Swap with next shape if next shape is not also selected
        if (!selectedIds.includes(newShapes[i + 1].id)) {
          [newShapes[i], newShapes[i + 1]] = [newShapes[i + 1], newShapes[i]];
        }
      }
    }
    setShapes(newShapes);
    saveToHistory(newShapes);
  };

  const sendBackward = () => {
    if (selectedIds.length === 0) return;
    const newShapes = [...shapes];
    // Move each selected shape down by one position if not already at bottom
    for (let i = 1; i < newShapes.length; i++) {
      if (selectedIds.includes(newShapes[i].id)) {
        // Swap with previous shape if previous shape is not also selected
        if (!selectedIds.includes(newShapes[i - 1].id)) {
          [newShapes[i], newShapes[i - 1]] = [newShapes[i - 1], newShapes[i]];
        }
      }
    }
    setShapes(newShapes);
    saveToHistory(newShapes);
  };

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Delete or Backspace key
      if (
        (e.key === "Delete" || e.key === "Backspace") &&
        selectedIds.length > 0
      ) {
        e.preventDefault();
        handleDelete();
      }
      // Copy: Cmd+C (Mac) or Ctrl+C (Windows/Linux)
      if ((e.metaKey || e.ctrlKey) && e.key === "c" && selectedIds.length > 0) {
        e.preventDefault();
        handleCopy();
      }
      // Paste: Cmd+V (Mac) or Ctrl+V (Windows/Linux)
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key === "v" &&
        copiedShapes.length > 0
      ) {
        e.preventDefault();
        handlePaste();
      }
      // Select All: Cmd+A (Mac) or Ctrl+A (Windows/Linux)
      if ((e.metaKey || e.ctrlKey) && e.key === "a") {
        e.preventDefault();
        setSelectedIds(shapes.map((s) => s.id));
      }
      // Escape: Exit transform mode
      if (e.key === "Escape") {
        setTransformingIds([]);
      }
      // Enter: Enter transform mode for selected shapes
      if (e.key === "Enter" && selectedIds.length > 0) {
        e.preventDefault();
        setTransformingIds(selectedIds);
      }
      // Arrow keys to move selected shapes
      if (
        (e.key === "ArrowUp" ||
          e.key === "ArrowDown" ||
          e.key === "ArrowLeft" ||
          e.key === "ArrowRight") &&
        selectedIds.length > 0
      ) {
        e.preventDefault();

        // Move by 10px if Shift is held, otherwise 1px
        const step = e.shiftKey ? 10 : 1;
        let dx = 0;
        let dy = 0;

        if (e.key === "ArrowUp") dy = -step;
        if (e.key === "ArrowDown") dy = step;
        if (e.key === "ArrowLeft") dx = -step;
        if (e.key === "ArrowRight") dx = step;

        const updatedShapes = shapes.map((shape) => {
          if (selectedIds.includes(shape.id)) {
            return {
              ...shape,
              x: shape.x + dx,
              y: shape.y + dy,
            };
          }
          return shape;
        });

        setShapes(updatedShapes);
        addToHistory(updatedShapes);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedIds, copiedShapes, shapes, history, historyStep]);

  const handleSelect = (id, e) => {
    // Multi-selection support: Shift or Cmd/Ctrl + click
    if (e && (e.evt.shiftKey || e.evt.metaKey || e.evt.ctrlKey)) {
      if (selectedIds.includes(id)) {
        // Deselect if already selected
        setSelectedIds(selectedIds.filter((selectedId) => selectedId !== id));
        setTransformingIds(transformingIds.filter((tId) => tId !== id));
      } else {
        // Add to selection
        setSelectedIds([...selectedIds, id]);
      }
    } else {
      // Single selection (replace current selection)
      setSelectedIds([id]);
      setTransformingIds([]); // Exit transform mode on new selection
    }
  };

  const handleDoubleClick = (id, e) => {
    // Double click enters transform mode
    if (!transformingIds.includes(id)) {
      setTransformingIds([id]);
      setSelectedIds([id]);
    }
  };

  const handleDeselect = (e) => {
    // Deselect when clicking on empty area
    const clickedOnEmpty = e.target === e.target.getStage();
    if (clickedOnEmpty) {
      setSelectedIds([]);
      setTransformingIds([]);
    }
  };

  const handleDragEnd = (id, e) => {
    const newShapes = shapes.map((shape) =>
      shape.id === id ? { ...shape, x: e.target.x(), y: e.target.y() } : shape,
    );
    setShapes(newShapes);
    saveToHistory(newShapes);

    // Reset cursor to grab (if still hovering over shape)
    const container = e.target.getStage().container();
    container.style.cursor = "grab";
  };

  const handleTransformEnd = (id, e) => {
    const node = e.target;
    const scaleX = node.scaleX();
    const scaleY = node.scaleY();

    const newShapes = shapes.map((shape) => {
      if (shape.id === id) {
        const updatedShape = {
          ...shape,
          x: node.x(),
          y: node.y(),
          rotation: node.rotation(),
        };

        // For shapes with width/height, apply scale and reset to 1
        if (shape.type === "rectangle" || shape.type === "square") {
          node.scaleX(1);
          node.scaleY(1);
          updatedShape.width = shape.width * scaleX;
          updatedShape.height = shape.height * scaleY;
        } else if (shape.type === "parallelogram") {
          node.scaleX(1);
          node.scaleY(1);
          updatedShape.width = shape.width * scaleX;
          updatedShape.height = shape.height * scaleY;
          updatedShape.skewX = node.skewX();
          updatedShape.skewY = node.skewY();
        } else {
          // For shapes with radius, keep the scale for free sizing
          updatedShape.scaleX = scaleX;
          updatedShape.scaleY = scaleY;
        }

        return updatedShape;
      }
      return shape;
    });

    setShapes(newShapes);
    saveToHistory(newShapes);
  };

  // Generate grid lines and dots
  const renderGrid = () => {
    if (gridMode === "off") return null;

    const elements = [];
    const gridColor = "#d0d0d0"; // Light gray for grid lines
    const majorGridColor = "#a0a0a0"; // Darker gray for inch marks
    const dotColor = "#b0b0b0"; // Light gray for dots

    // Render lines only in "full" mode
    if (gridMode === "full") {
      // Vertical lines (every 0.5 inch)
      for (let i = 0; i <= canvasWidth; i += PIXELS_PER_INCH / 2) {
        const isInchMark = i % PIXELS_PER_INCH === 0;
        elements.push(
          <Line
            key={`v-${i}`}
            points={[i, 0, i, canvasHeight]}
            stroke={isInchMark ? majorGridColor : gridColor}
            strokeWidth={isInchMark ? 1 : 0.5}
          />,
        );
      }

      // Horizontal lines (every 0.5 inch)
      for (let i = 0; i <= canvasHeight; i += PIXELS_PER_INCH / 2) {
        const isInchMark = i % PIXELS_PER_INCH === 0;
        elements.push(
          <Line
            key={`h-${i}`}
            points={[0, i, canvasWidth, i]}
            stroke={isInchMark ? majorGridColor : gridColor}
            strokeWidth={isInchMark ? 1 : 0.5}
          />,
        );
      }
    }

    // Render dots in both "full" and "dots" modes
    if (gridMode === "full" || gridMode === "dots") {
      // Dots at quarter-inch intervals (0.25")
      for (let x = 0; x <= canvasWidth; x += PIXELS_PER_INCH / 4) {
        for (let y = 0; y <= canvasHeight; y += PIXELS_PER_INCH / 4) {
          elements.push(
            <Circle
              key={`dot-${x}-${y}`}
              x={x}
              y={y}
              radius={1}
              fill={dotColor}
            />,
          );
        }
      }
    }

    return elements;
  };

  return (
    <div className="editor-container">
      <div className="editor-header">
        <h1>Quilt Block Canvas</h1>
        <div className="header-actions">
          <button
            className="grid-toggle-button"
            onClick={cycleGridMode}
            title="Cycle grid display: All → Dots Only → Off"
          >
            {getGridButtonText()}
          </button>
          <div className="canvas-controls">
            <div className="control-group">
              <label htmlFor="canvas-width">Block Width:</label>
              <input
                id="canvas-width"
                type="number"
                value={widthInInches}
                onChange={handleWidthChange}
                min="2"
                max="24"
                step="0.5"
              />
              <span className="unit">in</span>
            </div>

            <div className="control-group">
              <label htmlFor="canvas-height">Block Height:</label>
              <input
                id="canvas-height"
                type="number"
                value={heightInInches}
                onChange={handleHeightChange}
                min="2"
                max="24"
                step="0.5"
              />
              <span className="unit">in</span>
            </div>
          </div>
        </div>
      </div>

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
                {renderGrid()}

                {/* Shapes */}
                {shapes.map((shape) => {
                  const isSelected = selectedIds.includes(shape.id);
                  const commonProps = {
                    ref: (node) => {
                      shapeRefs.current[shape.id] = node;
                    },
                    x: shape.x,
                    y: shape.y,
                    fill: shape.fill,
                    stroke: shape.stroke,
                    strokeWidth: isSelected ? 2 : shape.strokeWidth,
                    strokeScaleEnabled: false,
                    rotation: shape.rotation,
                    scaleX: shape.scaleX,
                    scaleY: shape.scaleY,
                    draggable:
                      transformingIds.includes(shape.id) && !shape.locked,
                    onClick: (e) => handleSelect(shape.id, e),
                    onTap: (e) => handleSelect(shape.id, e),
                    onDblClick: (e) => handleDoubleClick(shape.id, e),
                    onDblTap: (e) => handleDoubleClick(shape.id, e),
                    onDragEnd: (e) => handleDragEnd(shape.id, e),
                    onTransformEnd: (e) => handleTransformEnd(shape.id, e),
                    onMouseEnter: (e) => {
                      const container = e.target.getStage().container();
                      if (shape.locked) {
                        container.style.cursor = "not-allowed";
                      } else if (transformingIds.includes(shape.id)) {
                        container.style.cursor = "grab";
                      } else {
                        container.style.cursor = "pointer";
                      }
                    },
                    onMouseLeave: (e) => {
                      const container = e.target.getStage().container();
                      container.style.cursor = "default";
                    },
                    onDragStart: (e) => {
                      const container = e.target.getStage().container();
                      container.style.cursor = "grabbing";
                    },
                  };

                  if (shape.type === "rectangle" || shape.type === "square") {
                    return (
                      <Rect
                        key={shape.id}
                        {...commonProps}
                        width={shape.width}
                        height={shape.height}
                      />
                    );
                  } else if (shape.type === "parallelogram") {
                    return (
                      <Rect
                        key={shape.id}
                        {...commonProps}
                        width={shape.width}
                        height={shape.height}
                        skewX={shape.skewX}
                        skewY={shape.skewY || 0}
                      />
                    );
                  } else if (shape.type === "circle") {
                    return (
                      <Circle
                        key={shape.id}
                        {...commonProps}
                        radius={shape.radius}
                      />
                    );
                  } else if (
                    shape.type === "half-circle" ||
                    shape.type === "quarter-circle"
                  ) {
                    return (
                      <Wedge
                        key={shape.id}
                        {...commonProps}
                        radius={shape.radius}
                        angle={shape.angle}
                      />
                    );
                  } else if (
                    shape.type === "triangle" ||
                    shape.type === "hexagon" ||
                    shape.type === "pentagon" ||
                    shape.type === "octagon"
                  ) {
                    return (
                      <RegularPolygon
                        key={shape.id}
                        {...commonProps}
                        radius={shape.radius}
                        sides={shape.sides}
                      />
                    );
                  }
                  return null;
                })}
                {transformingIds.length > 0 && (
                  <Transformer
                    ref={transformerRef}
                    anchorSize={6}
                    anchorCornerRadius={4}
                    rotateAnchorOffset={25}
                    rotationSnaps={[0, 45, 90, 135, 180, 225, 270, 315]}
                    borderStroke="#0c4d70"
                    borderStrokeWidth={1.5}
                    anchorStroke="#0c4d70"
                    anchorFill="#ffffff"
                    anchorStrokeWidth={1}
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
          onUpdateShape={handleUpdateShape}
          onUndo={handleUndo}
          onCopy={handleCopy}
          onPaste={handlePaste}
          onDelete={handleDelete}
          onBringToFront={bringToFront}
          onSendToBack={sendToBack}
          onBringForward={bringForward}
          onSendBackward={sendBackward}
          canUndo={historyStep > 0}
          canPaste={copiedShapes.length > 0}
        />
      </div>
    </div>
  );
}

export default QuiltEditor;
