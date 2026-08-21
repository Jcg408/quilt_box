import { Rect } from "react-konva";

export default function QuiltBoardCells({
  cells,
  boardX,
  boardY,
  renderedCellPixelSize,
  inchesToPixels,
  imageCache,
  onCellClick,
}) {
  return (
    <>
      {cells.map((row, rowIndex) =>
        row.map((cell, colIndex) => {
          if (!cell) return null;

          const x = boardX + colIndex * renderedCellPixelSize;
          const y = boardY + rowIndex * renderedCellPixelSize;
          const key = `cell-${rowIndex}-${colIndex}`;

          if (cell.fillType === "fabric" && cell.fillImageUrl) {
            const image = imageCache[cell.fillImageUrl];
            return (
              <Rect
                key={key}
                x={x}
                y={y}
                width={renderedCellPixelSize}
                height={renderedCellPixelSize}
                fillPatternImage={image || undefined}
                fillPatternScale={{
                  x: inchesToPixels / 100,
                  y: inchesToPixels / 100,
                }}
                fill={image ? undefined : cell.fill || "#ffffff"}
                stroke={cell.stroke || "rgba(0,0,0,0.08)"}
                strokeWidth={1}
                onClick={() => onCellClick?.(rowIndex, colIndex)}
              />
            );
          }

          return (
            <Rect
              key={key}
              x={x}
              y={y}
              width={renderedCellPixelSize}
              height={renderedCellPixelSize}
              fill={cell.fill || "transparent"}
              onClick={() => onCellClick?.(rowIndex, colIndex)}
            />
          );
        }),
      )}
    </>
  );
}
