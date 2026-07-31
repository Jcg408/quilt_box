import { useMemo, useState } from "react";
import { useEditorContext } from "../contexts/EditorContext.jsx";

export function useToolbarCustomShapes() {
  const {
    selectedShape,
    customShapes,
    saveCustomShape,
    addCustomShape,
    deleteCustomShape,
  } = useEditorContext();

  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [templateName, setTemplateName] = useState("");
  const [saveError, setSaveError] = useState("");

  const hasSavedShapes = customShapes.length > 0;

  const options = useMemo(
    () => customShapes.map((shape) => ({ id: shape.id, name: shape.name })),
    [customShapes],
  );

  const openSaveModal = () => {
    if (!selectedShape) return;
    setSaveError("");
    setTemplateName("");
    setIsSaveModalOpen(true);
  };

  const closeSaveModal = () => {
    setSaveError("");
    setTemplateName("");
    setIsSaveModalOpen(false);
  };

  const handleSaveModal = async () => {
    const trimmedName = templateName.trim();

    if (!selectedShape || !trimmedName) {
      setSaveError("Name is required.");
      return;
    }

    try {
      await saveCustomShape(selectedShape, trimmedName);
      closeSaveModal();
    } catch (error) {
      if (error.errors?.name) {
        setSaveError(
          Array.isArray(error.errors.name)
            ? error.errors.name.join(" ")
            : String(error.errors.name),
        );
      } else if (error.details) {
        setSaveError(
          Array.isArray(error.details)
            ? error.details.join(" ")
            : error.details,
        );
      } else {
        setSaveError(error.message || "Failed to save custom shape.");
      }
    }
  };

  const handleSelectShape = (event) => {
    const templateId = event.target.value;
    setSelectedTemplateId(templateId);
    if (!templateId) return;
    addCustomShape(templateId);
  };

  const handleDeleteShape = async () => {
    if (!selectedTemplateId) return;

    const template = customShapes.find(
      (item) => item.id === selectedTemplateId,
    );
    if (!template) return;

    if (!window.confirm(`Delete custom shape "${template.name}"?`)) {
      return;
    }

    try {
      await deleteCustomShape(selectedTemplateId);
      setSelectedTemplateId("");
    } catch (error) {
      setSaveError(error.message || "Failed to delete custom shape.");
    }
  };

  const handleTemplateNameChange = (event) => {
    setTemplateName(event.target.value);
  };

  return {
    selectedShape,
    customShapes,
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
  };
}
