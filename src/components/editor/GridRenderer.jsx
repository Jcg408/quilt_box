import { Line, Circle } from "react-konva";
import { generateGridData } from "../../utils/gridHelpers.js";

function GridRenderer({ canvasWidth, canvasHeight, gridMode }) {
  const { lines, dots } = generateGridData(canvasWidth, canvasHeight, gridMode);

  return (
    <>
      {lines.map((line) => (
        <Line
          key={line.key}
          points={line.points}
          stroke={line.stroke}
          strokeWidth={line.strokeWidth}
        />
      ))}
      {dots.map((dot) => (
        <Circle
          key={dot.key}
          x={dot.x}
          y={dot.y}
          radius={dot.radius}
          fill={dot.fill}
        />
      ))}
    </>
  );
}

export default GridRenderer;
