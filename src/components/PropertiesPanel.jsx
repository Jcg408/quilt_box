import { useState, useEffect, useRef } from "react";
import { HexColorPicker } from "react-colorful";
import "../styles/PropertiesPanel.css";

const PIXELS_PER_INCH = 100;

function PropertiesPanel({
  selectedShape,
  selectedCount,
  onUpdateShape,
  onUndo,
  onCopy,
  onPaste,
  onDelete,
  onBringToFront,
  onSendToBack,
  onBringForward,
  onSendBackward,
  canUndo,
  canPaste,
}) {
  const [activeTab, setActiveTab] = useState(null); // Start with no tab selected
  const [fillColor, setFillColor] = useState("#ffffff");
  const [strokeColor, setStrokeColor] = useState("#0c4d70");
  const [strokeWidth, setStrokeWidth] = useState(1);
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [radius, setRadius] = useState("");
  const [colorHistory, setColorHistory] = useState(() => {
    const saved = localStorage.getItem("quiltbox-color-history");
    return saved ? JSON.parse(saved) : [];
  });
  const [showFillPicker, setShowFillPicker] = useState(false);
  const [showStrokePicker, setShowStrokePicker] = useState(false);

  const fillPickerRef = useRef(null);
  const strokePickerRef = useRef(null);

  // Update local state when selected shape changes
  useEffect(() => {
    if (selectedShape) {
      setFillColor(
        selectedShape.fill === "transparent" ? "#ffffff" : selectedShape.fill,
      );
      setStrokeColor(selectedShape.stroke || "#0c4d70");
      setStrokeWidth(selectedShape.strokeWidth || 1);

      // Set dimensions based on shape type
      if (selectedShape.radius !== undefined) {
        setRadius((selectedShape.radius / PIXELS_PER_INCH).toFixed(2));
      }
      if (selectedShape.width !== undefined) {
        setWidth((selectedShape.width / PIXELS_PER_INCH).toFixed(2));
      }
      if (selectedShape.height !== undefined) {
        setHeight((selectedShape.height / PIXELS_PER_INCH).toFixed(2));
      }
    }
  }, [selectedShape]);

  // Clean up old localStorage key (one-time migration)
  useEffect(() => {
    localStorage.removeItem("quiltbox-saved-colors");
  }, []);

  // Click outside to close color pickers
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        fillPickerRef.current &&
        !fillPickerRef.current.contains(event.target)
      ) {
        setShowFillPicker(false);
      }
      if (
        strokePickerRef.current &&
        !strokePickerRef.current.contains(event.target)
      ) {
        setShowStrokePicker(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const addToColorHistory = (color) => {
    // Don't add transparent or duplicates at the front
    if (color === "transparent" || color === colorHistory[0]) return;

    const newHistory = [
      color,
      ...colorHistory.filter((c) => c !== color),
    ].slice(0, 12);
    setColorHistory(newHistory);
    localStorage.setItem("quiltbox-color-history", JSON.stringify(newHistory));
  };

  const handleFillColorChange = (color) => {
    setFillColor(color);
    onUpdateShape(selectedShape.id, { fill: color });
    addToColorHistory(color);
  };

  const handleFillColorTextChange = (e) => {
    const color = e.target.value;
    if (/^#[0-9A-F]{6}$/i.test(color)) {
      handleFillColorChange(color);
    } else {
      setFillColor(color); // Allow typing incomplete hex
    }
  };

  const handleStrokeColorChange = (color) => {
    setStrokeColor(color);
    onUpdateShape(selectedShape.id, { stroke: color });
    addToColorHistory(color);
  };

  const handleStrokeColorTextChange = (e) => {
    const color = e.target.value;
    if (/^#[0-9A-F]{6}$/i.test(color)) {
      handleStrokeColorChange(color);
    } else {
      setStrokeColor(color); // Allow typing incomplete hex
    }
  };

  const handleStrokeWidthChange = (e) => {
    const value = parseFloat(e.target.value);
    if (!isNaN(value) && value >= 0 && value <= 10) {
      setStrokeWidth(value);
      onUpdateShape(selectedShape.id, { strokeWidth: value });
    }
  };

  const handleWidthChange = (e) => {
    const inches = parseFloat(e.target.value);
    setWidth(e.target.value);
    if (!isNaN(inches) && inches > 0) {
      onUpdateShape(selectedShape.id, { width: inches * PIXELS_PER_INCH });
    }
  };

  const handleHeightChange = (e) => {
    const inches = parseFloat(e.target.value);
    setHeight(e.target.value);
    if (!isNaN(inches) && inches > 0) {
      onUpdateShape(selectedShape.id, { height: inches * PIXELS_PER_INCH });
    }
  };

  const handleRadiusChange = (e) => {
    const inches = parseFloat(e.target.value);
    setRadius(e.target.value);
    if (!isNaN(inches) && inches > 0) {
      onUpdateShape(selectedShape.id, { radius: inches * PIXELS_PER_INCH });
    }
  };

  const copyFillToStroke = () => {
    setStrokeColor(fillColor);
    onUpdateShape(selectedShape.id, { stroke: fillColor });
    addToColorHistory(fillColor);
  };

  const copyStrokeToFill = () => {
    setFillColor(strokeColor);
    onUpdateShape(selectedShape.id, { fill: strokeColor });
    addToColorHistory(strokeColor);
  };

  const applyHistoryColor = (color, isFill) => {
    if (isFill) {
      setFillColor(color);
      onUpdateShape(selectedShape.id, { fill: color });
    } else {
      setStrokeColor(color);
      onUpdateShape(selectedShape.id, { stroke: color });
    }
  };

  // Render navigation and content based on active tab
  const renderNavigation = () => (
    <div className="panel-navigation">
      <button
        className={`nav-button ${activeTab === "properties" ? "active" : ""}`}
        onClick={() => setActiveTab("properties")}
      >
        Shape Properties
      </button>
      <button
        className={`nav-button ${activeTab === "actions" ? "active" : ""}`}
        onClick={() => setActiveTab("actions")}
      >
        Shape Actions
      </button>
    </div>
  );

  const renderContent = () => {
    if (!activeTab) {
      return null;
    }

    return activeTab === "properties"
      ? renderShapeProperties()
      : renderShapeActions();
  };

  const renderShapeActions = () => (
    <div className="actions-content">
      <div className="action-section">
        <h4>Edit Actions</h4>
        <button
          className="action-button undo-button"
          onClick={onUndo}
          disabled={!canUndo}
        >
          ↶ Undo
        </button>
        <button
          className="action-button copy-button"
          onClick={onCopy}
          disabled={selectedCount === 0}
          title="Copy selected shape(s) (Cmd/Ctrl+C)"
        >
          📋 Copy
        </button>
        <button
          className="action-button paste-button"
          onClick={onPaste}
          disabled={!canPaste}
          title="Paste shape(s) (Cmd/Ctrl+V)"
        >
          📄 Paste
        </button>
        <button
          className="action-button delete-button"
          onClick={onDelete}
          disabled={selectedCount === 0}
          title="Delete selected shape(s)"
        >
          🗑 Delete
        </button>
      </div>

      <div className="action-section">
        <h4>Layer Ordering</h4>
        <button
          className="action-button layer-button"
          onClick={onBringToFront}
          disabled={selectedCount === 0}
          title="Bring to Front"
        >
          ⬆️⬆️ To Front
        </button>
        <button
          className="action-button layer-button"
          onClick={onBringForward}
          disabled={selectedCount === 0}
          title="Bring Forward"
        >
          ⬆️ Forward
        </button>
        <button
          className="action-button layer-button"
          onClick={onSendBackward}
          disabled={selectedCount === 0}
          title="Send Backward"
        >
          ⬇️ Backward
        </button>
        <button
          className="action-button layer-button"
          onClick={onSendToBack}
          disabled={selectedCount === 0}
          title="Send to Back"
        >
          ⬇️⬇️ To Back
        </button>
      </div>

      {selectedCount > 1 && (
        <div className="selection-info">
          <p>
            <strong>{selectedCount} shapes selected</strong>
            <br />
            <small>Actions will apply to all selected shapes</small>
          </p>
        </div>
      )}
    </div>
  );

  const renderShapeProperties = () => {
    if (!selectedShape) {
      return (
        <div className="empty-state">
          {selectedCount > 1 ? (
            <p className="multi-selection">
              {selectedCount} shapes selected
              <br />
              <small>Switch to Shape Actions to manage your selection</small>
            </p>
          ) : (
            <p className="no-selection">
              Select a shape to edit its properties
            </p>
          )}
        </div>
      );
    }

    const hasWidthHeight =
      selectedShape.type === "rectangle" ||
      selectedShape.type === "square" ||
      selectedShape.type === "parallelogram";
    const hasRadius = selectedShape.radius !== undefined;

    return (
      <div className="properties-content">
        <div className="property-group">
          <label>Fill Color</label>
          <div className="color-input-group">
            <div className="color-picker-wrapper" ref={fillPickerRef}>
              <button
                className="color-swatch"
                style={{ backgroundColor: fillColor }}
                onClick={() => setShowFillPicker(!showFillPicker)}
                title="Click to open color picker"
              />
              {showFillPicker && (
                <div className="color-picker-popover">
                  <HexColorPicker
                    color={fillColor}
                    onChange={handleFillColorChange}
                  />
                </div>
              )}
            </div>
            <input
              type="text"
              value={fillColor}
              onChange={handleFillColorTextChange}
              className="color-text"
              placeholder="#ffffff"
            />
          </div>
          <button
            onClick={copyStrokeToFill}
            className="copy-color-btn"
            title="Copy stroke color to fill"
          >
            ← Copy from Stroke
          </button>
        </div>

        <div className="property-group">
          <label>Stroke Color</label>
          <div className="color-input-group">
            <div className="color-picker-wrapper" ref={strokePickerRef}>
              <button
                className="color-swatch"
                style={{ backgroundColor: strokeColor }}
                onClick={() => setShowStrokePicker(!showStrokePicker)}
                title="Click to open color picker"
              />
              {showStrokePicker && (
                <div className="color-picker-popover">
                  <HexColorPicker
                    color={strokeColor}
                    onChange={handleStrokeColorChange}
                  />
                </div>
              )}
            </div>
            <input
              type="text"
              value={strokeColor}
              onChange={handleStrokeColorTextChange}
              className="color-text"
              placeholder="#0c4d70"
            />
          </div>
          <button
            onClick={copyFillToStroke}
            className="copy-color-btn"
            title="Copy fill color to stroke"
          >
            ← Copy from Fill
          </button>
        </div>

        {colorHistory.length > 0 && (
          <div className="property-group">
            <label>Recent Colors</label>
            <div className="color-history">
              <div className="color-history-row">
                <span className="history-label">Fill:</span>
                {colorHistory.map((color) => (
                  <button
                    key={`fill-${color}`}
                    className="history-color-swatch"
                    style={{ backgroundColor: color }}
                    onClick={() => applyHistoryColor(color, true)}
                    title={`Apply ${color} to fill`}
                  />
                ))}
              </div>
              <div className="color-history-row">
                <span className="history-label">Stroke:</span>
                {colorHistory.map((color) => (
                  <button
                    key={`stroke-${color}`}
                    className="history-color-swatch"
                    style={{ backgroundColor: color }}
                    onClick={() => applyHistoryColor(color, false)}
                    title={`Apply ${color} to stroke`}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="property-group">
          <label>Stroke Width (px)</label>
          <input
            type="number"
            value={strokeWidth}
            onChange={handleStrokeWidthChange}
            min="0"
            max="10"
            step="0.5"
            className="number-input"
          />
        </div>

        <div className="property-group">
          <label>Aspect Ratio</label>
          <button
            className={`lock-button ${selectedShape.aspectRatioLocked ? "locked" : "unlocked"}`}
            onClick={() =>
              onUpdateShape(selectedShape.id, {
                aspectRatioLocked: !selectedShape.aspectRatioLocked,
              })
            }
            title={
              selectedShape.aspectRatioLocked
                ? "Unlock to resize freely"
                : "Lock to resize proportionally"
            }
          >
            {selectedShape.aspectRatioLocked ? "🔒 Locked" : "🔓 Unlocked"}
          </button>
        </div>

        {hasRadius && (
          <div className="property-group">
            <label>Radius (inches)</label>
            <input
              type="number"
              value={radius}
              onChange={handleRadiusChange}
              min="0.1"
              step="0.1"
              className="number-input"
            />
          </div>
        )}

        {hasWidthHeight && (
          <>
            <div className="property-group">
              <label>Width (inches)</label>
              <input
                type="number"
                value={width}
                onChange={handleWidthChange}
                min="0.1"
                step="0.1"
                className="number-input"
              />
            </div>
            <div className="property-group">
              <label>Height (inches)</label>
              <input
                type="number"
                value={height}
                onChange={handleHeightChange}
                min="0.1"
                step="0.1"
                className="number-input"
              />
            </div>
          </>
        )}

        <div className="shape-info">
          <small>
            <strong>Type:</strong> {selectedShape.type}
          </small>
        </div>
      </div>
    );
  };

  return (
    <div className="properties-panel">
      <h3>Shape Editor</h3>
      {renderNavigation()}
      <div className="panel-content">{renderContent()}</div>
      <div className="shortcuts-section">
        <h4>Quick Reference</h4>
        <ul className="shortcuts-list">
          <li>
            <strong>Click</strong> select shape
          </li>
          <li>
            <strong>Double-Click</strong> transform mode
          </li>
          <li>
            <strong>Enter</strong> transform selected
          </li>
          <li>
            <strong>Escape</strong> exit transform
          </li>
          <li>
            <strong>Cmd/Ctrl+A</strong> select all
          </li>
          <li>
            <strong>Cmd/Ctrl+C</strong> copy
          </li>
          <li>
            <strong>Cmd/Ctrl+V</strong> paste
          </li>
          <li>
            <strong>Delete/Backspace</strong> remove
          </li>
          <li>
            <strong>Arrow Keys</strong> move shape
          </li>
          <li>
            <strong>Shift+Arrow</strong> move 10px
          </li>
          <li>
            <strong>Shift/Cmd+Click</strong> multi-select
          </li>
        </ul>
        <p className="seam-note">
          <em>Note: Seam allowance not added to shapes.</em>
        </p>
      </div>
    </div>
  );
}

export default PropertiesPanel;
