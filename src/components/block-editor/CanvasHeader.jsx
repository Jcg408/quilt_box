import { useState } from "react";
import { PIXELS_PER_INCH } from "../../utils/constants.js";
import BoardHeaderControls from "./BoardHeaderControls.jsx";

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
  onZoomIn,
  onZoomOut,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [showQuickReference, setShowQuickReference] = useState(false);
  const widthInInches = canvasWidth / PIXELS_PER_INCH;
  const heightInInches = canvasHeight / PIXELS_PER_INCH;
  const disabled = isSaving || !hasShapes;

  return (
    <div className="flex flex-wrap items-center justify-between gap-5 sm:gap-4 bg-white sm:py-4 m-auto sticky top-0 z-50">
      <div className="flex flex-col">
        <p className="text-md sm:text-2xl font-semibold text-theme-blue">Quilt Block Canvas</p>
      </div>

      <BoardHeaderControls
        controlsId="canvas-header-controls"
        isOpen={isOpen}
        onToggleOpen={() => setIsOpen((current) => !current)}
        homeLink="/"
        galleryLink="/block-designs"
        galleryLabel="Block Design Gallery"
        additionalButtons={
          <button
            className={disabled ? "btn-save-disabled" : "btn-nav-blue"}
            onClick={onSaveDesign}
            disabled={disabled}
            title={hasShapes ? "Save current design" : "Add a shape before saving"}
          >
            {isSaving ? "Saving…" : "Save Design"}
          </button>
        }
        gridMode={gridMode}
        snapToGrid={snapToGrid}
        showCenterGuides={showCenterGuides}
        onGridModeToggle={onGridModeToggle}
        onSnapToggle={onSnapToggle}
        onToggleCenterGuides={onToggleCenterGuides}
        widthLabel="Block Width:"
        heightLabel="Block Height:"
        widthValue={widthInInches}
        heightValue={heightInInches}
        minValue={2}
        maxValue={24}
        onWidthChange={onWidthChange}
        onHeightChange={onHeightChange}
        onZoomIn={onZoomIn}
        onZoomOut={onZoomOut}
      />
      <button
        type="button"
        className="btn-quick-reference"
        onClick={() => setShowQuickReference((value) => !value)}
      >
        Quick References
      </button>

      {showQuickReference && (
        <div
          id="canvas-quick-reference"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700 sm:text-sm"
        >
          <div className="font-semibold text-theme-blue mb-2">Keyboard & mouse shortcuts</div>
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
  );
}

export default CanvasHeader;
