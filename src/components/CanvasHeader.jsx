import { PIXELS_PER_INCH } from "../utils/constants.js";
import { getGridButtonText } from "../utils/gridHelpers.js";
import { useNavigate } from "react-router-dom";

function CanvasHeader({
  canvasWidth,
  canvasHeight,
  gridMode,
  onWidthChange,
  onHeightChange,
  onGridModeToggle,
  onSaveDesign,
  isSaving,
  saveMessage,
}) {
  const navigate = useNavigate();
  const widthInInches = canvasWidth / PIXELS_PER_INCH;
  const heightInInches = canvasHeight / PIXELS_PER_INCH;

  return (
    <div className="editor-header">
      <h1>Quilt Block Canvas</h1>
      <div className="header-actions">
        <button
          className="back-button"
          onClick={() => navigate("/")}
          title="Back to landing page"
        >
          ← Exit Block Canvas
        </button>
        <button
          className="save-design-button"
          onClick={onSaveDesign}
          disabled={isSaving}
          title="Save current design"
        >
          {isSaving ? "Saving…" : "Save Design"}
        </button>
        {saveMessage && <span className="save-status">{saveMessage}</span>}
        <button
          className="grid-toggle-button"
          onClick={onGridModeToggle}
          title="Cycle grid display: All → Dots Only → Off"
        >
          {getGridButtonText(gridMode)}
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
