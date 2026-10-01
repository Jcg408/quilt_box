import FillProperties from "./shape-properties/FillProperties.jsx";
import StrokeProperties from "./shape-properties/StrokeProperties.jsx";
import SizeProperties from "./shape-properties/SizeProperties.jsx";

import { useEffect, useState } from "react";

function ShapeProperties(props) {
  const { selectedShape, selectedCount } = props;
  const [activeFillType, setActiveFillType] = useState(selectedShape?.fillType ?? "color");

  useEffect(() => {
    setActiveFillType(selectedShape?.fillType ?? "color");
  }, [selectedShape?.fillType]);

  if (!selectedShape) {
    return (
      <div className="py-3">
        {selectedCount > 1 ? (
          <p className="rounded-3xl border border-theme-blue bg-slate-100 p-5 text-center text-theme-blue font-semibold">
            {selectedCount} shapes selected
            <br />
            <small className="block mt-2 text-sm font-normal text-slate-600">
              Switch to Shape Actions to manage your selection
            </small>
          </p>
        ) : (
          <p className="text-center text-slate-500 italic">
            Select a shape to edit its properties
          </p>
        )}
      </div>
    );
  }

  const showStrokeProperties = activeFillType !== "image" && activeFillType !== "fabric";

  return (
    <div className="space-y-4">
      <FillProperties
        {...props}
        onFillTypeChange={setActiveFillType}
        selectedShape={{ ...selectedShape, fillType: activeFillType }}
      />
      {showStrokeProperties && <StrokeProperties {...props} />}
      <SizeProperties {...props} />
    </div>
  );
}

export default ShapeProperties;
