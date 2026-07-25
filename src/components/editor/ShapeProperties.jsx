import FillProperties from "./shape-properties/FillProperties.jsx";
import StrokeProperties from "./shape-properties/StrokeProperties.jsx";
import SizeProperties from "./shape-properties/SizeProperties.jsx";

function ShapeProperties(props) {
  const { selectedShape, selectedCount } = props;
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
          <p className="no-selection">Select a shape to edit its properties</p>
        )}
      </div>
    );
  }

  return (
    <div className="properties-content">
      <FillProperties {...props} />
      <StrokeProperties {...props} />
      <SizeProperties {...props} />
    </div>
  );
}

export default ShapeProperties;
