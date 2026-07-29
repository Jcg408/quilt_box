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

  const handleSaveModal = () => {
    const trimmedName = templateName.trim();

    if (!selectedShape || !trimmedName) {
      setSaveError("Name is required.");
      return;
    }

    saveCustomShape(selectedShape, trimmedName);
    closeSaveModal();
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
