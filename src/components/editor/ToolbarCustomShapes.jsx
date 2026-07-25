import { useMemo, useState } from "react";
import { useEditorContext } from "../../contexts/EditorContext.jsx";
import trashIcon from "../../svgs/trash.svg";

function ToolbarCustomShapes() {
  const {
    selectedShape,
    customShapes,
    saveCustomShape,
    addCustomShape,
    deleteCustomShape,
  } = useEditorContext();
  const [selectedTemplateId, setSelectedTemplateId] = useState("");

  const hasSavedShapes = customShapes.length > 0;

  const handleSaveShape = () => {
    if (!selectedShape) return;
    const name = window.prompt("Enter a name for this custom shape:");
    if (!name?.trim()) return;
    saveCustomShape(selectedShape, name.trim());
  };

  const handleSelectShape = (event) => {
    const templateId = event.target.value;
    setSelectedTemplateId(templateId);
    if (!templateId) return;
    addCustomShape(Number(templateId));
  };

  const handleDeleteShape = () => {
    if (!selectedTemplateId) return;
    deleteCustomShape(Number(selectedTemplateId));
    setSelectedTemplateId("");
  };

  const options = useMemo(
    () => customShapes.map((shape) => ({ id: shape.id, name: shape.name })),
    [customShapes],
  );

  return (
    <div className="toolbar-section toolbar-custom-shapes">
      <h4>Custom Shapes</h4>
      <button
        type="button"
        className="toolbar-save-button"
        onClick={handleSaveShape}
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
    </div>
  );
}

export default ToolbarCustomShapes;
