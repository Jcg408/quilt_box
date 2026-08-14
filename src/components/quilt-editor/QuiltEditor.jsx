import { useMemo } from "react";
import QuiltBoard from "./QuiltBoard.jsx";
import { useQuiltEditor } from "../../hooks/useQuiltEditor.js";

export default function QuiltEditor() {
  const {
    layoutMatrix,
    rows,
    columns,
    cellSizeInches,
    bindingWidthInches,
    bindingFillType,
    bindingFillValue,
    backgroundFillType,
    backgroundFillValue,
    blockThumbnails,
    gridMode,
    showCenterGuides,
    onToggleGridMode,
    onToggleShowCenterGuides,
    onUpdateBoardDimension,
    onCellClick,
  } = useQuiltEditor();

  const boardSizeLabel = useMemo(
    () => `${rows} × ${columns} cells • ${cellSizeInches}" each`,
    [rows, columns, cellSizeInches],
  );

  return (
    <div className="quilt-editor-page">
      <div className="quilt-editor-header">
        <h1>Quilt Board Editor</h1>
        <p className="quilt-editor-subtitle">
          This editor renders the quilt layout using a real-world inch scale and
          a responsive Konva stage.
        </p>
      </div>

      <div className="quilt-editor-layout">
        <aside className="quilt-editor-sidebar">
          <section className="quilt-editor-section">
            <h2>Board Settings</h2>
            <div className="field-group">
              <label>
                Rows
                <input
                  type="number"
                  min="1"
                  value={rows}
                  onChange={(event) =>
                    onUpdateBoardDimension(
                      "rows",
                      parseInt(event.target.value, 10),
                    )
                  }
                />
              </label>
              <label>
                Columns
                <input
                  type="number"
                  min="1"
                  value={columns}
                  onChange={(event) =>
                    onUpdateBoardDimension(
                      "columns",
                      parseInt(event.target.value, 10),
                    )
                  }
                />
              </label>
              <label>
                Cell size (inches)
                <input
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={cellSizeInches}
                  onChange={(event) =>
                    onUpdateBoardDimension(
                      "cellSizeInches",
                      parseFloat(event.target.value),
                    )
                  }
                />
              </label>
              <label>
                Binding width (inches)
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={bindingWidthInches}
                  onChange={(event) =>
                    onUpdateBoardDimension(
                      "bindingWidthInches",
                      parseFloat(event.target.value),
                    )
                  }
                />
              </label>
            </div>
          </section>

          <section className="quilt-editor-section">
            <h2>Board style</h2>
            <div className="field-group">
              <div>
                <strong>Binding</strong>
                <div>{bindingFillType}</div>
              </div>
              <div>
                <strong>Background</strong>
                <div>{backgroundFillType}</div>
              </div>
              <div>
                <strong>Grid</strong>
                <button type="button" onClick={onToggleGridMode}>
                  {gridMode}
                </button>
              </div>
              <div>
                <strong>Center guides</strong>
                <button type="button" onClick={onToggleShowCenterGuides}>
                  {showCenterGuides ? "On" : "Off"}
                </button>
              </div>
            </div>
          </section>

          <section className="quilt-editor-section">
            <h2>Board info</h2>
            <p>{boardSizeLabel}</p>
            <p>
              Layout data has {layoutMatrix.blocks.length} block placement(s).
            </p>
            <p>Tap or click a cell in the board to toggle a sample fill.</p>
          </section>
        </aside>

        <main className="quilt-editor-main">
          <QuiltBoard
            layoutMatrix={layoutMatrix}
            rows={rows}
            columns={columns}
            cellSizeInches={cellSizeInches}
            bindingWidthInches={bindingWidthInches}
            bindingFillType={bindingFillType}
            bindingFillValue={bindingFillValue}
            backgroundFillType={backgroundFillType}
            backgroundFillValue={backgroundFillValue}
            blockThumbnails={blockThumbnails}
            gridMode={gridMode}
            showCenterGuides={showCenterGuides}
            onCellClick={onCellClick}
          />
        </main>
      </div>
    </div>
  );
}
