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
    <div className="toolbar-section toolbar-custom-shapes">
      <h4>Custom Shapes</h4>
      <button
        type="button"
        className="toolbar-save-button"
        onClick={openSaveModal}
        disabled={!selectedShape}
      >
        Save Shape
      </button>

      <div className="toolbar-custom-shapes-row">
        <label htmlFor="custom-shape-select" className="toolbar-select-label">
          Select Shape
        </label>
        <div className="toolbar-select-with-action">
          <select
            id="custom-shape-select"
            value={selectedTemplateId}
            onChange={handleSelectShape}
            className="toolbar-select"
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
            className="toolbar-icon-button"
            onClick={handleDeleteShape}
            disabled={!selectedTemplateId}
            aria-label="Delete selected custom shape"
          >
            <img src={trashIcon} alt="Delete" />
          </button>
        </div>
      </div>

      {isSaveModalOpen && (
        <div className="save-shape-dialog" role="dialog" aria-modal="true">
          <div className="save-shape-dialog-panel">
            <div className="save-shape-dialog-header">
              <span className="save-shape-dialog-title">Save Custom Shape</span>
              <button
                type="button"
                className="save-shape-dialog-close"
                onClick={closeSaveModal}
                aria-label="Close save shape dialog"
              >
                ×
              </button>
            </div>
            <div className="save-shape-dialog-body">
              <label
                className="save-shape-dialog-label"
                htmlFor="save-shape-name"
              >
                Shape name
              </label>
              <input
                id="save-shape-name"
                type="text"
                value={templateName}
                onChange={handleTemplateNameChange}
                className="save-shape-dialog-input"
                placeholder="Enter shape name"
              />
              {saveError && (
                <p className="save-shape-dialog-error">{saveError}</p>
              )}
            </div>
            <div className="save-shape-dialog-actions">
              <button
                type="button"
                className="save-shape-dialog-button save-shape-dialog-cancel"
                onClick={closeSaveModal}
              >
                Cancel
              </button>
              <button
                type="button"
                className="save-shape-dialog-button save-shape-dialog-submit"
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
