import { PIXELS_PER_INCH } from "../../utils/constants.js";
import { getGridButtonText } from "../../utils/gridHelpers.js";
import { useNavigate } from "react-router-dom";

function CanvasHeader({
  canvasWidth,
  canvasHeight,
  gridMode,
  snapToGrid,
  showCenterGuides,
  hasShapes,
  onWidthChange,
  onHeightChange,
  onGridModeToggle,
  onSnapToggle,
  onToggleCenterGuides,
  onSaveDesign,
  isSaving,
}) {
  const navigate = useNavigate();
  const widthInInches = canvasWidth / PIXELS_PER_INCH;
  const heightInInches = canvasHeight / PIXELS_PER_INCH;

  return (
    <div className="canvas-header">
      <h1>Quilt Block Canvas</h1>
      <div className="flex space-x-2 ms-100">
        <button
          className="bg-theme-blue text-white text-sm font-semibold py-4 px-6 rounded-md hover:bg-hover-blue"
          onClick={() => navigate("/")}
          title="Back to landing page"
        >
          Home
        </button>
        <button
          className="bg-theme-blue text-white text-sm font-semibold py-4 px-6 rounded-md hover:bg-hover-blue"
          onClick={() => navigate("/designs")}
          title="View saved block designs"
        >
          Block Design Gallery
        </button>
        <button
          className="save-design-button bg-theme-blue text-white text-sm font-semibold py-4 px-5 rounded-md hover:bg-hover-blue"
          onClick={onSaveDesign}
          disabled={isSaving || !hasShapes}
          title={
            hasShapes ? "Save current design" : "Add a shape before saving"
          }
        >
          {isSaving ? "Saving…" : "Save Design"}
        </button>

        <button
          className="grid-toggle-button"
          onClick={onGridModeToggle}
          title="Cycle grid display: All → Dots Only → Off"
        >
          {getGridButtonText(gridMode)}
        </button>
        <button
          className="snap-toggle-button"
          onClick={onSnapToggle}
          title="Toggle snap to quarter-inch grid"
        >
          {snapToGrid ? "⊟ Snap: On" : "⊞ Snap: Off"}
        </button>
        <button
          className="snap-toggle-button"
          onClick={onToggleCenterGuides}
          title="Toggle board center guide lines"
        >
          {showCenterGuides ? "Center Guides: On" : "Center Guides: Off"}
        </button>
        <div className="canvas-controls">
          <div className="control-group">
            <label htmlFor="canvas-width">Block Width:</label>
            <input
              id="canvas-width"
              type="number"
              value={widthInInches}
              onChange={onWidthChange}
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
              onChange={onHeightChange}
              min="2"
              max="24"
              step="0.5"
            />
            <span className="unit">in</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CanvasHeader;
