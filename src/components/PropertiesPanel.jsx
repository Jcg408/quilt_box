import { useState, useEffect, useRef } from "react";
import { HexColorPicker } from "react-colorful";
import "../styles/PropertiesPanel.css";

const PIXELS_PER_INCH = 100;

function PropertiesPanel({ selectedShape, onUpdateShape }) {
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

  if (!selectedShape) {
    return (
      <div className="properties-panel">
        <h3>Properties</h3>
        <p className="no-selection">Select a shape to edit its properties</p>
      </div>
    );
  }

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

  const hasWidthHeight =
    selectedShape.type === "rectangle" ||
    selectedShape.type === "square" ||
    selectedShape.type === "parallelogram";
  const hasRadius = selectedShape.radius !== undefined;

  return (
    <div className="properties-panel">
      <h3>Properties</h3>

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
}

export default PropertiesPanel;
