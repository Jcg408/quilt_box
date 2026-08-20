import { Line, Circle } from "react-konva";

export default function QuiltBoardGrid({
  boardX,
  boardY,
  boardWidth,
  boardHeight,
  rows,
  columns,
  renderedCellPixelSize,
  gridMode,
}) {
  const showCellGrid = gridMode !== "off";
  const showCellDots = gridMode === "dots";

  if (!showCellGrid && !showCellDots) {
    return null;
  }

  return (
    <>
      {showCellGrid && (
        <>
          {Array.from({ length: columns + 1 }).map((_, colIndex) => (
            <Line
              key={`cell-v-${colIndex}`}
              points={[
                boardX + colIndex * renderedCellPixelSize,
                boardY,
                boardX + colIndex * renderedCellPixelSize,
                boardY + boardHeight,
              ]}
              stroke="#94a3b8"
              strokeWidth={colIndex === 0 || colIndex === columns ? 1.5 : 0.7}
            />
          ))}
          {Array.from({ length: rows + 1 }).map((_, rowIndex) => (
            <Line
              key={`cell-h-${rowIndex}`}
              points={[
                boardX,
                boardY + rowIndex * renderedCellPixelSize,
                boardX + boardWidth,
                boardY + rowIndex * renderedCellPixelSize,
              ]}
              stroke="#94a3b8"
              strokeWidth={rowIndex === 0 || rowIndex === rows ? 1.5 : 0.7}
            />
          ))}
        </>
      )}

      {showCellDots &&
        Array.from({ length: rows + 1 }).flatMap((_, rowIndex) =>
          Array.from({ length: columns + 1 }).map((__, colIndex) => (
            <Circle
              key={`cell-dot-${rowIndex}-${colIndex}`}
              x={boardX + colIndex * renderedCellPixelSize}
              y={boardY + rowIndex * renderedCellPixelSize}
              radius={2}
              fill="#94a3b8"
            />
          )),
        )}
    </>
  );
}
