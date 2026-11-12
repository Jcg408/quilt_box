import { Rect } from "react-konva";
import { getFabricPatternProps } from "../../utils/fabricPatternUtils.js";

export default function QuiltBoardCells({
  cells,
  boardX,
  boardY,
  renderedCellPixelSize,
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

          if (cell.fillType === "image" && cell.fillImageUrl) {
            const image = imageCache[cell.fillImageUrl];
            const patternProps = image
              ? getFabricPatternProps({
                  image,
                  fillPatternOffset: cell.fillPatternOffset || { x: 0, y: 0 },
                  fillPatternRepeat: cell.fillPatternRepeat || "repeat",
                  fillPatternRotation: 0,
                  fillPatternFlipX: cell.fillPatternFlipX ?? false,
                  fillPatternFlipY: cell.fillPatternFlipY ?? false,
                })
              : {};

            return (
              <Rect
                key={key}
                x={x}
                y={y}
                width={renderedCellPixelSize}
                height={renderedCellPixelSize}
                fill={image ? undefined : cell.fill || "#ffffff"}
                stroke={cell.stroke || "rgba(0,0,0,0.08)"}
                strokeWidth={1}
                onClick={() => onCellClick?.(rowIndex, colIndex)}
                {...patternProps}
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
