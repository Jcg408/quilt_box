import { useEffect, useState } from "react";
import { useBlockEditorContext } from "../../contexts/BlockEditorContext.jsx";
import FillProperties from "./shape-properties/FillProperties.jsx";
import StrokeProperties from "./shape-properties/StrokeProperties.jsx";
import SizeProperties from "./shape-properties/SizeProperties.jsx";

function ShapeProperties(props) {
  const { selectedShape, selectedIds, selectedCount } = props;
  const [activeFillType, setActiveFillType] = useState(selectedShape?.fillType ?? "color");
  const [activeCategory, setActiveCategory] = useState(null);
  const {
    onBringToFront,
    onSendToBack,
    onBringForward,
    onSendBackward,
  } = useBlockEditorContext();

  useEffect(() => {
    setActiveFillType(selectedShape?.fillType ?? "color");
  }, [selectedShape?.fillType]);

  const showStrokeProperties = activeFillType !== "image" && activeFillType !== "fabric";

  const categories = [
    { id: "fills", label: "Shape fills" },
    { id: "adjustments", label: "Shape adjustments" },
    { id: "layering", label: "Shape layering" },
  ];

  return (
    <div className="space-y-4">
      <div className="shape-category-nav" role="tablist" aria-label="Shape settings categories">
        {categories.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            className={`shape-category-nav__button ${activeCategory === id ? "shape-category-nav__button--active" : ""}`}
            onClick={() => selectedShape && setActiveCategory(activeCategory === id ? null : id)}
            aria-expanded={activeCategory === id}
            disabled={!selectedShape}
          >
            {label}
          </button>
        ))}
      </div>

      {selectedShape && activeCategory === "fills" && (
        <div className="shape-section">
          <div className="space-y-3">
            <FillProperties
              {...props}
              onFillTypeChange={setActiveFillType}
              selectedShape={{ ...selectedShape, fillType: activeFillType }}
            />
            {showStrokeProperties && <StrokeProperties {...props} />}
          </div>
        </div>
      )}

      {selectedShape && activeCategory === "adjustments" && (
        <div className="shape-section">
          <SizeProperties {...props} />
        </div>
      )}

      {selectedShape && activeCategory === "layering" && (
        <div className="shape-section">
          <div className="shape-layering-grid">
            <button
              type="button"
              className="shape-layering-btn"
              onClick={() => onBringToFront(selectedIds)}
              disabled={selectedCount === 0}
            >
              Move to front
            </button>
            <button
              type="button"
              className="shape-layering-btn"
              onClick={() => onBringForward(selectedIds)}
              disabled={selectedCount === 0}
            >
              Move forward
            </button>
            <button
              type="button"
              className="shape-layering-btn"
              onClick={() => onSendBackward(selectedIds)}
              disabled={selectedCount === 0}
            >
              Move backward
            </button>
            <button
              type="button"
              className="shape-layering-btn"
              onClick={() => onSendToBack(selectedIds)}
              disabled={selectedCount === 0}
            >
              Move to back
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default ShapeProperties;
