import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Tooltip from "../ui/Tooltip.jsx";

export default function QuiltEditorHeader({
  rows,
  columns,
  gridMode,
  showCenterGuides,
  onToggleGridMode,
  onToggleShowCenterGuides,
  onZoomIn,
  onZoomOut,
  onUpdateBoardDimension,
  onClearBoard,
  canClearBoard,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onNavigateHome,
  onOpenSaveForm,
}) {
  const [isHeaderOpen, setIsHeaderOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="items-center justify-between sm:gap-4 bg-white py-2 ">
      <div className="sticky top-0 z-100 flex items-center justify-between bg-white p-4 px-8 shadow-md rounded-b-lg">
        <div className="flex flex-col ">
          <p className="text-md sm:text-2xl font-semibold text-theme-blue mx-1">
            Quilt Board Editor
          </p>
        </div>
        <button
          type="button"
          className="my-3 text-md font-semibold text-theme-blue transition hover:text-hover-blue sm:hidden"
          onClick={() => setIsHeaderOpen((current) => !current)}
        >
          {isHeaderOpen ? "Hide Board Controls ▾" : "Show Board Controls ▸"}
        </button>
        <div
          className={`${isHeaderOpen ? "flex" : "hidden"} relative flex-wrap items-center gap-3 sm:flex`}
        >
          <button type="button" className="btn-nav-blue" onClick={() => navigate("/")}>
            Home
          </button>
          <button type="button" className="btn-nav-blue" onClick={() => navigate("/quilt-designs")}>
            Quilt Design Gallery
          </button>
          <button type="button" className="btn-nav-blue" onClick={onOpenSaveForm}>
            Save Quilt Design
          </button>
          <button
            type="button"
            className="btn-board-action disabled:opacity-50"
            onClick={onUndo}
            disabled={!canUndo}
          >
            Undo
          </button>
          <button
            type="button"
            className="btn-board-action disabled:opacity-50"
            onClick={onRedo}
            disabled={!canRedo}
          >
            Redo
          </button>
          <button
            type="button"
            className="btn-board-action disabled:opacity-50"
            onClick={onClearBoard}
            disabled={!canClearBoard}
          >
            Clear board
          </button>
          <label className="block text-xs sm:text-sm font-medium text-theme-blue">
            Board Rows
            <input
              type="number"
              min="1"
              value={rows}
              onChange={(event) => onUpdateBoardDimension("rows", parseInt(event.target.value, 10))}
              className="board-control-row-column"
            />
          </label>
          <label className="block text-xs sm:text-sm font-medium text-theme-blue">
            Board Columns
            <input
              type="number"
              min="1"
              value={columns}
              onChange={(event) =>
                onUpdateBoardDimension("columns", parseInt(event.target.value, 10))
              }
              className="board-control-row-column"
            />
          </label>
          <div className="flex items-center justify-between gap-2">
            <Tooltip label="Zoom out" position="bottom">
              <button type="button" onClick={onZoomOut} className="toggle-editor">
                -
              </button>
            </Tooltip>
            <Tooltip label="Zoom in" position="bottom">
              <button type="button" onClick={onZoomIn} className="toggle-editor">
                +
              </button>
            </Tooltip>
          </div>
          <div className="flex items-center justify-between gap-4">
            <button type="button" onClick={onToggleGridMode} className="toggle-editor">
              {gridMode === "full" ? "Grid: Blocks" : "Grid: None"}
            </button>
          </div>
          <div className="flex items-center justify-between gap-4">
            <button type="button" onClick={onToggleShowCenterGuides} className="toggle-editor">
              {showCenterGuides ? "Center Guides: On" : "Center Guides: Off"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
