import { useState } from "react";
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
  const [isOpen, setIsOpen] = useState(false);
  const [showQuickReference, setShowQuickReference] = useState(false);
  const widthInInches = canvasWidth / PIXELS_PER_INCH;
  const heightInInches = canvasHeight / PIXELS_PER_INCH;
  const disabled = isSaving || !hasShapes;

  return (
    <div className="flex flex-wrap items-center justify-between gap-5 sm:gap-4 bg-white sm:py-4 m-auto sticky top-0 z-50">
      <div className="flex flex-col">
        <p className="text-md sm:text-2xl font-semibold text-theme-blue">
          Quilt Block Canvas
        </p>
      </div>

      <button
        type="button"
        className="text-xs font-semibold text-theme-blue transition hover:text-hover-blue sm:hidden"
        onClick={() => setIsOpen((current) => !current)}
        aria-expanded={isOpen}
        aria-controls="canvas-header-controls"
      >
        {isOpen ? "Hide controls ▾" : "Show board controls ▸"}
      </button>

      <div
        id="canvas-header-controls"
        className={`${isOpen ? "flex" : "hidden"} flex-wrap items-center gap-1 sm:gap-3 sm:flex`}
      >
        <button
          className="btn-nav-blue"
          onClick={() => navigate("/")}
          title="Back to landing page"
        >
          Home
        </button>

        <button
          className="btn-nav-blue"
          onClick={() => navigate("/designs")}
          title="View saved block designs"
        >
          Block Design Gallery
        </button>

        <button
          className={disabled ? "btn-save-disabled" : "btn-nav-blue"}
          onClick={onSaveDesign}
          disabled={disabled}
          title={
            hasShapes ? "Save current design" : "Add a shape before saving"
          }
        >
          {isSaving ? "Saving…" : "Save Design"}
        </button>

        <button
          className="toggle-editor"
          onClick={onGridModeToggle}
          title="Cycle grid display: All → Dots Only → Off"
        >
          {getGridButtonText(gridMode)}
        </button>

        <button
          className="toggle-editor"
          onClick={onSnapToggle}
          title="Toggle snap to quarter-inch grid"
        >
          {snapToGrid ? "⊟ Snap: On" : "⊞ Snap: Off"}
        </button>

        <button
          className="toggle-editor"
          onClick={onToggleCenterGuides}
          title="Toggle board center guide lines"
        >
          {showCenterGuides ? "Center Guides: On" : "Center Guides: Off"}
        </button>

        <button
          type="button"
          className="toggle-editor"
          onClick={() => setShowQuickReference((current) => !current)}
          aria-expanded={showQuickReference}
          aria-controls="canvas-quick-reference"
          title="Show keyboard and mouse shortcuts"
        >
          Quick References
        </button>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label
              htmlFor="canvas-width"
              className="py-1 sm:px-2 font-semibold text-theme-blue text-xs sm:text-sm"
            >
              Block Width:
            </label>
            <input
              id="canvas-width"
              type="number"
              value={widthInInches}
              onChange={onWidthChange}
              min="2"
              max="24"
              step="0.5"
              className="block_input-field"
            />
            <span className="text-sm text-slate-600">in</span>
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="canvas-height"
              className="font-semibold text-theme-blue text-xs sm:text-sm"
            >
              Block Height:
            </label>
            <input
              id="canvas-height"
              type="number"
              value={heightInInches}
              onChange={onHeightChange}
              min="2"
              max="24"
              step="0.5"
              className="block_input-field"
            />
            <span className="text-sm text-slate-600">in</span>
          </div>
        </div>
        {showQuickReference && (
          <div
            id="canvas-quick-reference"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700 sm:text-sm"
          >
            <div className="font-semibold text-theme-blue mb-2">
              Keyboard & mouse shortcuts
            </div>
            <ul className="grid gap-2 sm:grid-cols-2">
              <li>
                <strong>Click</strong> select shape
              </li>
              <li>
                <strong>Double-click</strong> enter transform mode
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
                <strong>Cmd/Ctrl+Z</strong> undo
              </li>
              <li>
                <strong>Delete/Backspace</strong> remove
              </li>
              <li>
                <strong>Arrow keys</strong> nudge shape
              </li>
              <li>
                <strong>Shift+Arrow</strong> move in larger steps
              </li>
              <li>
                <strong>Shift/Cmd+Click</strong> multi-select
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export default CanvasHeader;
