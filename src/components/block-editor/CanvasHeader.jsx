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
        designGuidesLink="/library/design-guides"
        designGuidesLabel="Design Guides"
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
    </div>
  );
}

export default CanvasHeader;
