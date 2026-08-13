import { useCallback, useMemo, useState } from "react";
import { createQuiltDesign } from "../api/quiltDesignsApi.js";

const DEFAULT_FORM_VALUES = {
  name: "",
  description: "",
  notes: "",
};

const dataUrlToFile = async (dataUrl, filename = "quilt-design.png") => {
  if (typeof dataUrl !== "string") return null;

  const [meta, base64] = dataUrl.split(",");
  if (!meta?.startsWith("data:") || !base64) return null;

  const response = await fetch(dataUrl);
  const blob = await response.blob();
  return new File([blob], filename, {
    type: response.headers.get("content-type") || "image/png",
  });
};

export function useQuiltBoardSave(stageRef, board) {
  const [formValues, setFormValues] = useState(DEFAULT_FORM_VALUES);
  const [isSaveFormOpen, setIsSaveFormOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);
  const [submitErrors, setSubmitErrors] = useState({});

  const hasPlacedBlocks = useMemo(
    () => Array.isArray(board?.placedBlocks) && board.placedBlocks.length > 0,
    [board],
  );

  const validateValues = useCallback(
    (values) => {
      const errors = {};

      if (!values.name?.trim()) {
        errors.name = "Design name is required.";
      }

      if (!hasPlacedBlocks) {
        errors.base = "Add at least one block before saving.";
      }

      return errors;
    },
    [hasPlacedBlocks],
  );

  const openSaveForm = useCallback(() => {
    setFormValues(DEFAULT_FORM_VALUES);
    setSubmitErrors({});
    setSaveMessage(null);
    setIsSaveFormOpen(true);
  }, []);

  const closeSaveForm = useCallback(() => {
    setIsSaveFormOpen(false);
  }, []);

  const clientValidationErrors = useMemo(
    () => validateValues(formValues),
    [formValues, validateValues],
  );

  const validationErrors = {
    ...clientValidationErrors,
    ...submitErrors,
  };

  const isSaveFormValid = Object.keys(clientValidationErrors).length === 0;

  const saveDesign = useCallback(
    async (values) => {
      const errors = validateValues(values);
      if (Object.keys(errors).length > 0) {
        setSubmitErrors(errors);
        const message =
          errors.base || errors.name || "Unable to save the design.";
        setSaveMessage(message);
        throw new Error(message);
      }

      setSubmitErrors({});
      setSaveMessage(null);
      setIsSaving(true);

      try {
        if (!stageRef?.current?.toDataURL) {
          throw new Error("Unable to generate quilt image preview.");
        }

        const dataUrl = stageRef.current.toDataURL({
          pixelRatio: 1,
          mimeType: "image/png",
          quality: 0.8,
        });

        const imageFile = await dataUrlToFile(dataUrl, "quilt-design.png");
        if (!imageFile) {
          throw new Error("Unable to generate quilt image preview.");
        }

        const payload = {
          name: values.name.trim(),
          description: values.description?.trim() || "",
          notes: values.notes?.trim() || "",
          metadata: {
            board,
            savedAt: new Date().toISOString(),
          },
          image: imageFile,
        };

        const saved = await createQuiltDesign(payload);
        setSaveMessage(null);
        return saved;
      } catch (error) {
        const message = error?.message || "Failed to save quilt design.";
        setSubmitErrors({ base: message });
        setSaveMessage(message);
        throw error;
      } finally {
        setIsSaving(false);
      }
    },
    [board, stageRef, validateValues],
  );

  const handleFormValuesChange = useCallback(
    (nextValues) => {
      setFormValues(nextValues);
      if (Object.keys(submitErrors).length > 0) {
        setSubmitErrors({});
      }
    },
    [submitErrors],
  );

  return {
    formValues,
    setFormValues: handleFormValuesChange,
    isSaveFormOpen,
    openSaveForm,
    closeSaveForm,
    isSaving,
    saveMessage,
    validationErrors,
    isSaveFormValid,
    saveDesign,
    hasPlacedBlocks,
  };
}
