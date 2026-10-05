import { Line } from "react-konva";

export default function EditorCanvasGuides({
  canvasWidth,
  canvasHeight,
  showCenterGuides,
}) {
  if (!showCenterGuides) {
    return null;
  }

  return (
    <>
      <Line
        points={[canvasWidth / 2, 0, canvasWidth / 2, canvasHeight]}
        stroke="#00a802"
        dash={[8, 6]}
        strokeWidth={1}
        opacity={1}
      />
      <Line
        points={[0, canvasHeight / 2, canvasWidth, canvasHeight / 2]}
        stroke="#00a802"
        dash={[8, 6]}
        strokeWidth={2}
        opacity={1}
      />
    </>
  );
}
