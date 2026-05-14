import "../styles/Toolbar.css";
import squareIcon from "../svgs/shapes/square.svg";
import rectangleIcon from "../svgs/shapes/rectangle.svg";
import circleIcon from "../svgs/shapes/circle.svg";
import halfCircleIcon from "../svgs/shapes/halfCircle.svg";
import quarterCircleIcon from "../svgs/shapes/quarterCircle.svg";
import triangleIcon from "../svgs/shapes/triangle.svg";
import hexagonIcon from "../svgs/shapes/hexagon.svg";
import pentagonIcon from "../svgs/shapes/pentagon.svg";
import octagonIcon from "../svgs/shapes/octagon.svg";
import parallelogramIcon from "../svgs/shapes/parallelogram.svg";
import lineIcon from "../svgs/shapes/line.svg";

function Toolbar({ onAddShape }) {
  const shapes = [
    { type: "square", label: "Square", icon: squareIcon },
    { type: "rectangle", label: "Rectangle", icon: rectangleIcon },
    { type: "circle", label: "Circle", icon: circleIcon },
    { type: "line", label: "Line", icon: lineIcon },
    {
      type: "half-circle",
      label: "Half Circle",
      icon: halfCircleIcon,
    },
    {
      type: "quarter-circle",
      label: "Quarter Circle",
      icon: quarterCircleIcon,
    },
    { type: "triangle", label: "Triangle", icon: triangleIcon },
    { type: "hexagon", label: "Hexagon", icon: hexagonIcon },
    { type: "pentagon", label: "Pentagon", icon: pentagonIcon },
    { type: "octagon", label: "Octagon", icon: octagonIcon },
    { type: "parallelogram", label: "Parallelogram", icon: parallelogramIcon },
  ];

  return (
    <div className="toolbar">
      <h3>Select Shape</h3>
      <div className="toolbar-buttons">
        {shapes.map((shape) => (
          <button
            key={shape.type}
            className="tool-button"
            onClick={() => onAddShape(shape.type)}
            title={`Add ${shape.label}`}
          >
            <img src={shape.icon} alt={shape.label} className="shape-icon" />
            <span className="shape-label">{shape.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default Toolbar;
