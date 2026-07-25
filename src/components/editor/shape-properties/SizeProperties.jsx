export default function SizeProperties({
  selectedShape,
  width,
  height,
  radius,
  handleWidthChange,
  handleHeightChange,
  handleRadiusChange,
  onUpdateShape,
}) {
  const shapeType = selectedShape.type;
  const hasWidthHeight = ["rectangle", "square", "parallelogram"].includes(
    shapeType,
  );
  const hasRadius = selectedShape.radius !== undefined;

  return (
    <>
      <div className="property-group property-row">
        <div className="field-inline">
          <label htmlFor="aspect-ratio-toggle">Aspect Ratio</label>
          <button
            id="aspect-ratio-toggle"
            type="button"
            className={`aspect-ratio-button ${selectedShape.aspectRatioLocked ? "locked" : "unlocked"}`}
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
            {selectedShape.aspectRatioLocked
              ? "Aspect Ratio: Locked"
              : "Aspect Ratio: Unlocked"}
          </button>
        </div>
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
        <div className="property-group size-row">
          <div className="field-inline">
            <label htmlFor="width-inches">Width (inches)</label>
            <input
              id="width-inches"
              type="number"
              value={width}
              onChange={handleWidthChange}
              min="0.1"
              step="0.1"
              className="number-input number-input--small"
            />
          </div>
          <div className="field-inline">
            <label htmlFor="height-inches">Height (inches)</label>
            <input
              id="height-inches"
              type="number"
              value={height}
              onChange={handleHeightChange}
              min="0.1"
              step="0.1"
              className="number-input number-input--small"
            />
          </div>
        </div>
      )}
    </>
  );
}
