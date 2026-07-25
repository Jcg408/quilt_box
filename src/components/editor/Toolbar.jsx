import "../../styles/Toolbar.css";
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
    <div className="toolbar">
      <h3>Select Shape</h3>
      <div className="toolbar-buttons">
        {shapes.map((shape) => (
          <button
            key={shape.type}
            className="tool-button"
            onClick={() => addShapeAndSelect(shape.type)}
            title={`Add ${shape.label}`}
          >
            <img src={shape.icon} alt={shape.label} className="shape-icon" />
            <span className="shape-label">{shape.label}</span>
          </button>
        ))}
      </div>
      <ToolbarCustomShapes />
    </div>
  );
}

export default Toolbar;
