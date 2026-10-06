import { Line } from "react-konva";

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

  if (!showCellGrid) {
    return null;
  }

  return (
    <>
      {Array.from({ length: columns + 1 }).map((_, colIndex) => {
        const isEdge = colIndex === 0 || colIndex === columns;
        const strokeWidth = isEdge ? 1.5 : 0.7;

        let lineX = boardX + colIndex * renderedCellPixelSize;

        if (colIndex === columns) {
          lineX = boardX + boardWidth - strokeWidth / 2;
        } else if (colIndex === 0) {
          lineX = boardX + strokeWidth / 2;
        }

        return (
          <Line
            key={`cell-v-${colIndex}`}
            points={[lineX, boardY, lineX, boardY + boardHeight]}
            stroke="#94a3b8"
            strokeWidth={strokeWidth}
          />
        );
      })}

      {Array.from({ length: rows + 1 }).map((_, rowIndex) => {
        const isEdge = rowIndex === 0 || rowIndex === rows;
        const strokeWidth = isEdge ? 1.5 : 0.7;

        let lineY = boardY + rowIndex * renderedCellPixelSize;

        if (rowIndex === rows) {
          lineY = boardY + boardHeight - strokeWidth / 2;
        } else if (rowIndex === 0) {
          lineY = boardY + strokeWidth / 2;
        }

        return (
          <Line
            key={`cell-h-${rowIndex}`}
            points={[boardX, lineY, boardX + boardWidth, lineY]}
            stroke="#94a3b8"
            strokeWidth={strokeWidth}
          />
        );
      })}
    </>
  );
}
