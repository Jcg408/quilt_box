import { useBlockEditorContext } from "../../contexts/BlockEditorContext.jsx";

export default function BoardPropertiesPanel() {
  const {
    boardWidthInches,
    boardHeightInches,
    minBoardSize,
    maxBoardSize,
    handleWidthChange,
    handleHeightChange,
    snapToGrid,
    toggleSnapToGrid,
    showCenterGuides,
    toggleCenterGuides,
  } = useBlockEditorContext();

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
      <h3 className="text-base font-semibold text-theme-blue">
        Board Properties
      </h3>
      <div className="mt-4 grid gap-4">
        <label className="grid gap-2 text-sm text-slate-700">
          <span className="font-semibold">Width (inches)</span>
          <input
            type="number"
            min={minBoardSize}
            max={maxBoardSize}
            step="1"
            value={boardWidthInches}
            onChange={handleWidthChange}
            className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
          />
        </label>

        <label className="grid gap-2 text-sm text-slate-700">
          <span className="font-semibold">Height (inches)</span>
          <input
            type="number"
            min={minBoardSize}
            max={maxBoardSize}
            step="1"
            value={boardHeightInches}
            onChange={handleHeightChange}
            className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
          />
        </label>

        <div className="grid gap-2 text-sm">
          <button
            type="button"
            className="btn-secondary"
            onClick={toggleSnapToGrid}
          >
            {snapToGrid ? "Snap: On" : "Snap: Off"}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={toggleCenterGuides}
          >
            {showCenterGuides ? "Center Guides: On" : "Center Guides: Off"}
          </button>
        </div>
      </div>
    </div>
  );
}
