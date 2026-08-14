import FillProperties from "./shape-properties/FillProperties.jsx";
import StrokeProperties from "./shape-properties/StrokeProperties.jsx";
import SizeProperties from "./shape-properties/SizeProperties.jsx";

function ShapeProperties(props) {
  const { selectedShape, selectedCount } = props;
  if (!selectedShape) {
    return (
      <div className="py-10">
        {selectedCount > 1 ? (
          <p className="rounded-3xl border border-theme-blue bg-slate-100 p-5 text-center text-theme-blue font-semibold">
            {selectedCount} shapes selected
            <br />
            <small className="block mt-2 text-sm font-normal text-slate-600">
              Switch to Shape Actions to manage your selection
            </small>
          </p>
        ) : (
          <p className="text-center text-slate-500 italic py-10">
            Select a shape to edit its properties
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <FillProperties {...props} />
      <StrokeProperties {...props} />
      <SizeProperties {...props} />
    </div>
  );
}

export default ShapeProperties;
