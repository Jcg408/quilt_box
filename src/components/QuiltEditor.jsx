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

  const [canvasWidth, setCanvasWidth] = useState(600); // 6 inches
  const [canvasHeight, setCanvasHeight] = useState(600); // 6 inches
  const [showGrid, setShowGrid] = useState(true);

  const [shapes, setShapes] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [copiedShape, setCopiedShape] = useState(null);
  const [history, setHistory] = useState([[]]);
  const [historyStep, setHistoryStep] = useState(0);

  const transformerRef = useRef(null);
  const shapeRefs = useRef({});

  // Update transformer when selection changes
  useEffect(() => {
    if (selectedId && transformerRef.current) {
      const selectedNode = shapeRefs.current[selectedId];
      if (selectedNode) {
        transformerRef.current.nodes([selectedNode]);
        transformerRef.current.getLayer().batchDraw();
      }
    }
  }, [selectedId]);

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
      setSelectedId(null);
    }
  };

  const handleDelete = () => {
    if (selectedId) {
      const newShapes = shapes.filter((shape) => shape.id !== selectedId);
      setShapes(newShapes);
      saveToHistory(newShapes);
      setSelectedId(null);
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
    if (selectedId) {
      const shapeToCopy = shapes.find((shape) => shape.id === selectedId);
      if (shapeToCopy) {
        setCopiedShape(shapeToCopy);
      }
    }
  };

  const handlePaste = () => {
    if (copiedShape) {
      const newShape = {
        ...copiedShape,
        id: Date.now(),
        x: copiedShape.x + 70, // Offset by 70px to avoid overlap
        y: copiedShape.y + 70,
      };
      const newShapes = [...shapes, newShape];
      setShapes(newShapes);
      saveToHistory(newShapes);
      setSelectedId(newShape.id); // Select the new shape
    }
  };

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Delete or Backspace key
      if ((e.key === "Delete" || e.key === "Backspace") && selectedId) {
        e.preventDefault();
        handleDelete();
      }
      // Copy: Cmd+C (Mac) or Ctrl+C (Windows/Linux)
      if ((e.metaKey || e.ctrlKey) && e.key === "c" && selectedId) {
        e.preventDefault();
        handleCopy();
      }
      // Paste: Cmd+V (Mac) or Ctrl+V (Windows/Linux)
      if ((e.metaKey || e.ctrlKey) && e.key === "v" && copiedShape) {
        e.preventDefault();
        handlePaste();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedId, copiedShape, shapes, history, historyStep]);

  const handleSelect = (id) => {
    setSelectedId(id);
  };

  const handleDeselect = (e) => {
    // Deselect when clicking on empty area
    const clickedOnEmpty = e.target === e.target.getStage();
    if (clickedOnEmpty) {
      setSelectedId(null);
    }
  };

  const handleDragEnd = (id, e) => {
    const newShapes = shapes.map((shape) =>
      shape.id === id ? { ...shape, x: e.target.x(), y: e.target.y() } : shape,
    );
    setShapes(newShapes);
    saveToHistory(newShapes);

    // Reset cursor to move (if still hovering over shape)
    const container = e.target.getStage().container();
    container.style.cursor = "move";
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

  // Generate grid lines
  const renderGrid = () => {
    if (!showGrid) return null;

    const lines = [];
    const gridColor = "#d0d0d0"; // Light gray for grid lines
    const majorGridColor = "#a0a0a0"; // Darker gray for inch marks

    // Vertical lines (every 0.5 inch)
    for (let i = 0; i <= canvasWidth; i += PIXELS_PER_INCH / 2) {
      const isInchMark = i % PIXELS_PER_INCH === 0;
      lines.push(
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
      lines.push(
        <Line
          key={`h-${i}`}
          points={[0, i, canvasWidth, i]}
          stroke={isInchMark ? majorGridColor : gridColor}
          strokeWidth={isInchMark ? 1 : 0.5}
        />,
      );
    }

    return lines;
  };

  return (
    <div className="editor-container">
      <div className="editor-header">
        <h1>Quilt Block Canvas</h1>
        <div className="header-actions">
          <button
            className="undo-button"
            onClick={handleUndo}
            disabled={historyStep === 0}
          >
            ↶ Undo
          </button>
          <button
            className="copy-button"
            onClick={handleCopy}
            disabled={!selectedId}
            title="Copy selected shape (Cmd/Ctrl+C)"
          >
            📋 Copy Shape
          </button>
          <button
            className="paste-button"
            onClick={handlePaste}
            disabled={!copiedShape}
            title="Paste shape (Cmd/Ctrl+V)"
          >
            📄 Paste Shape
          </button>
          <button
            className="delete-button"
            onClick={handleDelete}
            disabled={!selectedId}
            title="Delete selected shape"
          >
            🗑 Delete Shape
          </button>
          <button
            className="grid-toggle-button"
            onClick={() => setShowGrid(!showGrid)}
            title={showGrid ? "Hide Grid" : "Show Grid"}
          >
            {showGrid ? "⊞ Hide Grid" : "⊞ Show Grid"}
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
                  const isSelected = shape.id === selectedId;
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
                    draggable: true,
                    onClick: () => handleSelect(shape.id),
                    onTap: () => handleSelect(shape.id),
                    onDragEnd: (e) => handleDragEnd(shape.id, e),
                    onTransformEnd: (e) => handleTransformEnd(shape.id, e),
                    onMouseEnter: (e) => {
                      const container = e.target.getStage().container();
                      container.style.cursor = "move";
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
                {selectedId && (
                  <Transformer
                    ref={transformerRef}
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

          <div className="canvas-instructions">
            <p>
              <strong>Click</strong> a shape to select • <strong>Drag</strong>{" "}
              to move • <strong>Use handles</strong> to resize/rotate •{" "}
              <strong>Cmd/Ctrl+C</strong> to copy • <strong>Cmd/Ctrl+V</strong>{" "}
              to paste • <strong>Delete/Backspace</strong> to remove
            </p>
            <p className="seam-note">
              <em>
                Note: Remember to add ¼" seam allowance to all sides when
                cutting pieces.
              </em>
            </p>
          </div>
        </div>

        <PropertiesPanel
          selectedShape={shapes.find((s) => s.id === selectedId)}
          onUpdateShape={handleUpdateShape}
        />
      </div>
    </div>
  );
}

export default QuiltEditor;
