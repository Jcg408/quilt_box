import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getGridButtonText } from "../../utils/gridHelpers.js";

export default function BoardHeaderControls({
  controlsId,
  isOpen,
  onToggleOpen,
  homeLink = "/",
  galleryLink = "/",
  galleryLabel = "Gallery",
  galleryItems = [],
  galleryButtonLabel = "Blocks",
  additionalButtons,
  gridMode,
  snapToGrid,
  showCenterGuides,
  onGridModeToggle,
  onSnapToggle,
  onToggleCenterGuides,
  onZoomIn,
  onZoomOut,
  widthLabel = "Width",
  heightLabel = "Height",
  widthValue,
  heightValue,
  minValue,
  maxValue,
  onWidthChange,
  onHeightChange,
}) {
  const navigate = useNavigate();
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="text-xs font-semibold text-theme-blue transition hover:text-hover-blue sm:hidden"
        onClick={onToggleOpen}
      >
        {isOpen ? "Hide board controls ▾" : "Show board controls ▸"}
      </button>

      <div
        id={controlsId}
        className={`${isOpen ? "flex" : "hidden"} relative flex-wrap items-center gap-3 sm:flex`}
      >
        <button
          className="btn-nav-blue"
          onClick={() => navigate(homeLink)}
          title="Home"
        >
          Home
        </button>

        <button
          className="btn-nav-blue"
          onClick={() => navigate(galleryLink)}
          title={galleryLabel}
        >
          {galleryLabel}
        </button>

        <div className="relative">
          <button
            className="btn-nav-blue"
            type="button"
            onClick={() => setIsGalleryOpen((current) => !current)}
            title="Open block gallery"
          >
            {galleryButtonLabel}
          </button>
          {isGalleryOpen && galleryItems.length > 0 && (
            <div className="gallery-dropdown">
              {galleryItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="gallery-dropdown-item"
                  onClick={() => setIsGalleryOpen(false)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {additionalButtons}

        <button className="toggle-editor" onClick={onZoomOut} title="Zoom out">
          −
        </button>
        <button className="toggle-editor" onClick={onZoomIn} title="Zoom in">
          +
        </button>

        <button
          className="toggle-editor"
          onClick={onGridModeToggle}
          title="Cycle grid display"
        >
          {getGridButtonText(gridMode)}
        </button>

        <button
          className="toggle-editor"
          onClick={onSnapToggle}
          title="Toggle snap to grid"
        >
          {snapToGrid ? "Snap: On" : "Snap: Off"}
        </button>

        <button
          className="toggle-editor"
          onClick={onToggleCenterGuides}
          title="Toggle center guides"
        >
          {showCenterGuides ? "Center Guides: On" : "Center Guides: Off"}
        </button>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label
              htmlFor={`${controlsId}-width`}
              className="py-1 sm:px-2 font-semibold text-theme-blue text-xs sm:text-sm"
            >
              {widthLabel}
            </label>
            <input
              id={`${controlsId}-width`}
              type="number"
              min={minValue}
              max={maxValue}
              step="1"
              value={widthValue}
              onChange={onWidthChange}
              className="block-input-field"
            />
            <span className="text-sm text-slate-600">in</span>
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor={`${controlsId}-height`}
              className="font-semibold text-theme-blue text-xs sm:text-sm"
            >
              {heightLabel}
            </label>
            <input
              id={`${controlsId}-height`}
              type="number"
              min={minValue}
              max={maxValue}
              step="1"
              value={heightValue}
              onChange={onHeightChange}
              className="block-input-field"
            />
            <span className="text-sm text-slate-600">in</span>
          </div>
        </div>
      </div>
    </>
  );
}
