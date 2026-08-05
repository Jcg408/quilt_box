import { useState } from "react";
import { useEditorContext } from "../../contexts/EditorContext.jsx";
import squareIcon from "../../svgs/shapes/square.svg";
import rectangleIcon from "../../svgs/shapes/rectangle.svg";
import circleIcon from "../../svgs/shapes/circle.svg";
import quarterCircleIcon from "../../svgs/shapes/quarterCircle.svg";
import triangleIcon from "../../svgs/shapes/triangle.svg";
import rightTriangleIcon from "../../svgs/shapes/rightTriangle.svg";
import hexagonIcon from "../../svgs/shapes/hexagon.svg";
import pentagonIcon from "../../svgs/shapes/pentagon.svg";
import parallelogramIcon from "../../svgs/shapes/parallelogram.svg";
import lineIcon from "../../svgs/shapes/line.svg";
import ToolbarCustomShapes from "./ToolbarCustomShapes.jsx";

function Toolbar() {
  const { addShapeAndSelect } = useEditorContext();
  const [isShapeListOpen, setIsShapeListOpen] = useState(false);

  const shapes = [
    { type: "line", label: "Line", icon: lineIcon },
    { type: "square", label: "Square", icon: squareIcon },
    { type: "rectangle", label: "Rectangle", icon: rectangleIcon },
    { type: "parallelogram", label: "Parallelogram", icon: parallelogramIcon },
    { type: "circle", label: "Circle", icon: circleIcon },
    {
      type: "quarter-circle",
      label: "Quarter Circle",
      icon: quarterCircleIcon,
    },
    { type: "triangle", label: "Triangle", icon: triangleIcon },
    {
      type: "right-triangle",
      label: "Right Triangle",
      icon: rightTriangleIcon,
    },
    { type: "hexagon", label: "Hexagon", icon: hexagonIcon },
    { type: "pentagon", label: "Pentagon", icon: pentagonIcon },
  ];

  return (
    <div className="toolbar rounded-1 border border-slate-200 bg-white p-1 sm:p-4 shadow-[2px_0_8px_rgba(0,0,0,0.1)] min-w-50 max-w-fit overflow-y-auto self-start">
      <h3 className="mb-2 text-center text-sm sm:text-xl font-semibold text-theme-blue underline">
        Select Shape
      </h3>
      <p className="text-sm text-slate-500 sm:hidden">Tap to expand shapes.</p>
      <button
        type="button"
        className="text-sm font-semibold text-theme-blue transition hover:text-hover-blue sm:hidden"
        onClick={() => setIsShapeListOpen((current) => !current)}
        aria-expanded={isShapeListOpen}
        aria-controls="shape-list"
      >
        {isShapeListOpen ? "Hide shapes ▾" : "Show shapes ▸"}
      </button>
      <div
        id="shape-list"
        className={`${isShapeListOpen ? "flex" : "hidden"} flex-col sm:gap-2 sm:flex`}
      >
        {shapes.map((shape) => (
          <button
            key={shape.type}
            className="flex w-full items-center gap-1 sm:gap-3 md:rounded-2xl border border-transparent bg-transparent px-2 sm:px-4 py-1 sm:py-3 text-left text-slate-900 transition hover:bg-slate-100 hover:translate-x-1"
            onClick={() => addShapeAndSelect(shape.type)}
            title={`Add ${shape.label}`}
          >
            <img
              src={shape.icon}
              alt={shape.label}
              className="h-4 sm:h-7 w-4 sm:w-7 object-contain"
            />
            <span className="text-sm sm:text-base font-medium">
              {shape.label}
            </span>
          </button>
        ))}
      </div>
      <div className="mt-6 border-t border-slate-200 pt-6">
        <ToolbarCustomShapes />
      </div>
    </div>
  );
}

export default Toolbar;
