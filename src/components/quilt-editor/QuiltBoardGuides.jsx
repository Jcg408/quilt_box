import { Line } from "react-konva";

export default function QuiltBoardGuides({
  stageWidth,
  stageHeight,
  showCenterGuides,
}) {
  if (!showCenterGuides) {
    return null;
  }

  return (
    <>
      <Line
        points={[stageWidth / 2, 0, stageWidth / 2, stageHeight]}
        stroke="#00a802"
        dash={[8, 6]}
        strokeWidth={1}
      />
      <Line
        points={[0, stageHeight / 2, stageWidth, stageHeight / 2]}
        stroke="#00a802"
        dash={[8, 6]}
        strokeWidth={1}
      />
    </>
  );
}
