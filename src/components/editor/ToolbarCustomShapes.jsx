import { useToolbarCustomShapes } from "../../hooks/useToolbarCustomShapes.js";
import trashIcon from "../../svgs/trash.svg";

function ToolbarCustomShapes() {
  const {
    selectedShape,
    hasSavedShapes,
    options,
    selectedTemplateId,
    isSaveModalOpen,
    templateName,
    saveError,
    openSaveModal,
    closeSaveModal,
    handleSaveModal,
    handleSelectShape,
    handleDeleteShape,
    handleTemplateNameChange,
  } = useToolbarCustomShapes();

  return (
    <div className="space-y-3 pt-6">
      <h4 className="text-base font-bold text-theme-blue underline">Custom Shapes</h4>
      <div className="space-y-2">
        <div className="flex gap-2">
          <select
            id="custom-shape-select"
            value={selectedTemplateId}
            onChange={handleSelectShape}
            className="min-w-0 flex-1 py-3 text-md text-slate-900 outline-none transition focus:border-theme-blue focus:ring-2 focus:ring-theme-blue"
            disabled={!hasSavedShapes}
          >
            <option value="">Select Shape</option>
            {options.map((option) => (
              <option key={option.id} value={option.id}>
                {option.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="inline-flex h-11 w-4 items-center justify-center text-slate-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={handleDeleteShape}
            disabled={!selectedTemplateId}
            aria-label="Delete selected custom shape"
          >
            <img src={trashIcon} alt="Delete" className="h-5 w-5" />
          </button>
        </div>
      </div>
     

      <button
        type="button"
        className="w-full rounded-2xl border border-slate-300 bg-theme-blue px-4 py-3 text-sm font-semibold text-white transition hover:bg-hover-blue disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed"
        onClick={openSaveModal}
        disabled={!selectedShape}
      >
        Save Custom Shape
      </button>

      {/* <div className="space-y-2">
        <label
          htmlFor="custom-shape-select"
          className="text-sm font-semibold text-slate-600"
        >
          Select Shape
        </label>
        <div className="flex gap-2">
          <select
            id="custom-shape-select"
            value={selectedTemplateId}
            onChange={handleSelectShape}
            className="min-w-0 flex-1 rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-theme-blue focus:ring-2 focus:ring-theme-blue"
            disabled={!hasSavedShapes}
          >
            <option value="">Select Shape</option>
            {options.map((option) => (
              <option key={option.id} value={option.id}>
                {option.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-300 bg-white text-slate-700 transition hover:border-theme-blue hover:text-theme-blue disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={handleDeleteShape}
            disabled={!selectedTemplateId}
            aria-label="Delete selected custom shape"
          >
            <img src={trashIcon} alt="Delete" className="h-5 w-5" />
          </button>
        </div>
      </div> */}

      {isSaveModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-6 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md overflow-hidden rounded-[1.25rem] bg-white shadow-[0_24px_60px_rgba(15,23,42,0.18)]">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <span className="text-sm font-bold text-slate-900">
                Save Custom Shape
              </span>
              <button
                type="button"
                className="text-xl text-slate-500 transition hover:text-slate-900"
                onClick={closeSaveModal}
                aria-label="Close save shape dialog"
              >
                ×
              </button>
            </div>
            <div className="space-y-3 px-5 py-4">
              <label
                className="block text-sm font-semibold text-slate-700"
                htmlFor="save-shape-name"
              >
                Shape name
              </label>
              <input
                id="save-shape-name"
                type="text"
                value={templateName}
                onChange={handleTemplateNameChange}
                className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-theme-blue focus:ring-2 focus:ring-theme-blue"
                placeholder="Enter shape name"
              />
              {saveError && <p className="text-sm text-red-600">{saveError}</p>}
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-200 px-5 pb-5 pt-3">
              <button
                type="button"
                className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                onClick={closeSaveModal}
              >
                Cancel
              </button>
              <button
                type="button"
                className="rounded-2xl bg-theme-blue px-4 py-3 text-sm font-semibold text-white transition hover:bg-hover-blue"
                onClick={handleSaveModal}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ToolbarCustomShapes;
