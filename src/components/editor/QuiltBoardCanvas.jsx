import { useEditorContext } from "../../contexts/EditorContext.jsx";
import { Stage, Layer, Line } from "react-konva";
import GridRenderer from "./GridRenderer";
import { PIXELS_PER_INCH } from "../../utils/constants.js";

export default function QuiltBoardCanvas({ stageRef, zoomLevel }) {
  const { boardWidthInches, boardHeightInches, gridMode, showCenterGuides } =
    useEditorContext();

  const canvasWidth = boardWidthInches * PIXELS_PER_INCH;
  const canvasHeight = boardHeightInches * PIXELS_PER_INCH;

  return (
    <div className="canvas-area">
      <div className="grid-legend">
        <div className="legend-item">
          <span className="legend-label">Dot spacing</span>
          <span className="legend-value">0.25&quot;</span>
        </div>
        <div className="legend-item">
          <span className="legend-label">Small square</span>
          <span className="legend-value">0.5&quot; × 0.5&quot;</span>
        </div>
        <div className="legend-item">
          <span className="legend-label">Large square</span>
          <span className="legend-value">1&quot; × 1&quot;</span>
        </div>
      </div>
      <div className="canvas-wrapper">
        <Stage
          width={canvasWidth}
          height={canvasHeight}
          ref={stageRef}
          style={{
            transform: `scale(${zoomLevel})`,
            transformOrigin: "top left",
          }}
        >
          <Layer>
            <GridRenderer
              canvasWidth={canvasWidth}
              canvasHeight={canvasHeight}
              gridMode={gridMode}
            />
            {showCenterGuides && (
              <>
                <Line
                  points={[canvasWidth / 2, 0, canvasWidth / 2, canvasHeight]}
                  stroke="#0f766e"
                  dash={[8, 6]}
                  strokeWidth={1}
                />
                <Line
                  points={[0, canvasHeight / 2, canvasWidth, canvasHeight / 2]}
                  stroke="#0f766e"
                  dash={[8, 6]}
                  strokeWidth={1}
                />
              </>
            )}
          </Layer>
        </Stage>
      </div>
    </div>
  );
}
