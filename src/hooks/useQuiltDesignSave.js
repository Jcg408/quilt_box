import { useEffect, useMemo, useState } from "react";
import { createQuiltDesign, updateQuiltDesign } from "../api/quiltDesignsApi.js";
import { validateDesignValues, buildQuiltPayload } from "../utils/quiltEditorHelpers.js";

export function useQuiltDesignSave(
  layoutMatrix,
  rows,
  columns,
  cellSizeInches,
  bindingWidthInches,
  bindingFillType,
  bindingFillValue,
  backgroundFillType,
  backgroundFillValue,
  stageRef,
  initialQuiltId = null,
  initialQuiltName = "Untitled Quilt Design",
  initialQuiltNotes = "",
) {
  const [currentQuiltId, setCurrentQuiltId] = useState(initialQuiltId ?? null);
  const [currentQuiltName, setCurrentQuiltName] = useState(
    initialQuiltName || "Untitled Quilt Design",
  );
  const [currentQuiltNotes, setCurrentQuiltNotes] = useState(initialQuiltNotes || "");

  useEffect(() => {
    setCurrentQuiltId(initialQuiltId ?? null);
  }, [initialQuiltId]);

  useEffect(() => {
    setCurrentQuiltName(initialQuiltName || "Untitled Quilt Design");
  }, [initialQuiltName]);

  useEffect(() => {
    setCurrentQuiltNotes(initialQuiltNotes || "");
  }, [initialQuiltNotes]);
  const [designFormValues, setDesignFormValues] = useState({
    name: "",
    notes: "",
  });
  const [isDesignFormOpen, setIsDesignFormOpen] = useState(false);
  const [isSavingDesign, setIsSavingDesign] = useState(false);
  const [designSaveMessage, setDesignSaveMessage] = useState(null);
  const [designSubmitErrors, setDesignSubmitErrors] = useState({});

  const clientValidationErrors = useMemo(
    () => validateDesignValues(designFormValues),
    [designFormValues],
  );

  const designValidationErrors = {
    ...clientValidationErrors,
    ...designSubmitErrors,
  };

  const generateThumbnail = () => {
    if (!stageRef?.current) return null;

    return stageRef.current.toDataURL({
      pixelRatio: 0.5,
      mimeType: "image/png",
      quality: 0.8,
    });
  };

  const isDesignFormValid = Object.keys(clientValidationErrors).length === 0;

  const saveQuiltDesign = async (formValues) => {
    const errors = validateDesignValues(formValues);

    if (Object.keys(errors).length > 0) {
      setDesignSubmitErrors(errors);
      const message = errors.name || errors.notes;
      setDesignSaveMessage(`Save failed: ${message}`);
      throw new Error(message);
    }

    setDesignSubmitErrors({});
    setIsSavingDesign(true);
    setDesignSaveMessage(null);

    try {
      const payload = {
        ...buildQuiltPayload({
          name: formValues.name.trim(),
          notes: formValues.notes,
          rows,
          columns,
          cellSizeInches,
          bindingWidthInches,
          bindingFillType,
          bindingFillValue,
          backgroundFillType,
          backgroundFillValue,
          layoutMatrix,
        }),
        thumbnail: generateThumbnail(),
      };

      const savedDesign = currentQuiltId
        ? await updateQuiltDesign(currentQuiltId, payload)
        : await createQuiltDesign(payload);

      setCurrentQuiltId(savedDesign.id);
      setCurrentQuiltName(savedDesign.name || formValues.name.trim());
      setCurrentQuiltNotes(savedDesign.notes || formValues.notes || "");
      setDesignSaveMessage(null);
      return savedDesign;
    } catch (error) {
      const errorMessage =
        error.errors?.name ||
        (error.errors && typeof error.errors === "object"
          ? Object.values(error.errors).flat().join(" ")
          : error.message) ||
        "Unable to save right now. Please try again.";
      setDesignSaveMessage(`Save failed: ${errorMessage}`);
      if (error.errors && typeof error.errors === "object") {
        setDesignSubmitErrors(error.errors);
      } else {
        setDesignSubmitErrors({ base: errorMessage });
      }
      throw error;
    } finally {
      setIsSavingDesign(false);
    }
  };

  const openDesignForm = () => {
    setDesignFormValues({
      name:
        currentQuiltName && currentQuiltName !== "Untitled Quilt Design" ? currentQuiltName : "",
      notes: currentQuiltNotes || "",
    });
    setDesignSaveMessage(null);
    setDesignSubmitErrors({});
    setIsDesignFormOpen(true);
  };

  const closeDesignForm = () => {
    setIsDesignFormOpen(false);
  };

  const handleDesignFormValuesChange = (nextValues) => {
    setDesignFormValues(nextValues);
    if (Object.keys(designSubmitErrors).length > 0) {
      setDesignSubmitErrors({});
    }
  };

  return {
    currentQuiltId,
    currentQuiltName,
    currentQuiltNotes,
    designFormValues,
    handleDesignFormValuesChange,
    isDesignFormOpen,
    openDesignForm,
    closeDesignForm,
    isDesignFormValid,
    validationErrors: designValidationErrors,
    isSavingDesign,
    saveMessage: designSaveMessage,
    saveQuiltDesign,
  };
}
