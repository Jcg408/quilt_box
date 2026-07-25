import { useState } from "react";

export default function CustomShapeSelector({
  customShapes,
  selectedShape,
  saveCustomShape,
  addCustomShape,
  deleteCustomShape,
}) {
  const [templateName, setTemplateName] = useState("");
  const [selectedTemplateId, setSelectedTemplateId] = useState("");

  const handleSave = () => {
    if (!selectedShape || !templateName.trim()) return;
    saveCustomShape(selectedShape, templateName.trim());
    setTemplateName("");
  };

  const handleInsert = () => {
    if (!selectedTemplateId) return;
    addCustomShape(Number(selectedTemplateId));
    setSelectedTemplateId("");
  };

  const handleDelete = () => {
    if (!selectedTemplateId) return;
    const template = customShapes.find(
      (item) => item.id === Number(selectedTemplateId),
    );
    if (!template) return;
    if (window.confirm(`Delete custom shape "${template.name}"?`)) {
      deleteCustomShape(Number(selectedTemplateId));
      setSelectedTemplateId("");
    }
  };

  return (
    <div className="property-group">
      <label>Custom Shapes</label>
      <div className="field-inline">
        <input
          type="text"
          value={templateName}
          onChange={(event) => setTemplateName(event.target.value)}
          placeholder="Custom shape name"
          className="text-input"
          disabled={!selectedShape}
        />
        <button
          type="button"
          className="action-button"
          onClick={handleSave}
          disabled={!selectedShape || !templateName.trim()}
        >
          Save
        </button>
      </div>

      <div className="field-inline">
        <select
          value={selectedTemplateId}
          onChange={(event) => setSelectedTemplateId(event.target.value)}
          className="shape-select"
        >
          <option value="">Choose saved shape</option>
          {customShapes.map((template) => (
            <option key={template.id} value={template.id}>
              {template.name}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="action-button"
          onClick={handleInsert}
          disabled={!selectedTemplateId}
        >
          Insert
        </button>
        <button
          type="button"
          className="delete-button"
          onClick={handleDelete}
          disabled={!selectedTemplateId}
        >
          Delete
        </button>
      </div>
    </div>
  );
}
