import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  createBlockDesign,
  updateBlockDesign,
  fetchBlockDesign,
} from "../api/blockDesignsApi.js";

export function useDesignManager(stageRef, canvasState, shapes, shapeActions) {
  const { designId } = useParams();
  const [currentDesignId, setCurrentDesignId] = useState(null);
  const [currentDesignName, setCurrentDesignName] = useState(
    "Untitled Quilt Block",
  );
  const [currentDesignDescription, setCurrentDesignDescription] = useState("");
  const [currentDesignNotes, setCurrentDesignNotes] = useState("");
  const [designFormValues, setDesignFormValues] = useState({
    name: "",
    description: "",
    notes: "",
  });
  const [isDesignFormOpen, setIsDesignFormOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);
  const [submitErrors, setSubmitErrors] = useState({});
  const [isLoadingDesign, setIsLoadingDesign] = useState(false);
  const [loadError, setLoadError] = useState(null);

  const generateThumbnail = () => {
    if (!stageRef.current) return null;

    const transformer = stageRef.current.findOne("Transformer");
    const transformerVisible = transformer?.visible();
    if (transformer) transformer.visible(false);

    const dataUrl = stageRef.current.toDataURL({
      pixelRatio: 0.5,
      mimeType: "image/png",
      quality: 0.8,
    });

    if (transformer) transformer.visible(transformerVisible);

    return dataUrl;
  };

  const NAME_MIN_LENGTH = 3;
  const NAME_MAX_LENGTH = 60;
  const TEXT_MAX_LENGTH = 255;

  const validateDesignValues = (values) => {
    const errors = {};
    const name = values.name?.trim() || "";
    const description = values.description || "";
    const notes = values.notes || "";

    if (!name) {
      errors.name = "Design name is required.";
    } else if (name.length < NAME_MIN_LENGTH) {
      errors.name = `Name must be at least ${NAME_MIN_LENGTH} characters.`;
    } else if (name.length > NAME_MAX_LENGTH) {
      errors.name = `Name cannot exceed ${NAME_MAX_LENGTH} characters.`;
    }

    if (description.length > TEXT_MAX_LENGTH) {
      errors.description = `Description cannot exceed ${TEXT_MAX_LENGTH} characters.`;
    }

    if (notes.length > TEXT_MAX_LENGTH) {
      errors.notes = `Notes cannot exceed ${TEXT_MAX_LENGTH} characters.`;
    }

    if (!Array.isArray(shapes) || shapes.length === 0) {
      errors.shapes = "Add at least one shape before saving.";
    }

    return errors;
  };

  const buildDesignPayload = ({ name, description, notes }) => ({
    name,
    description,
    notes,
    canvas_data: {
      shapes,
    },
    settings: {
      width: canvasState.canvasWidth,
      height: canvasState.canvasHeight,
      gridMode: canvasState.gridMode,
      snapToGrid: canvasState.snapToGrid,
    },
    metadata: {
      savedAt: new Date().toISOString(),
    },
    thumbnail: generateThumbnail(),
  });

  const { setShapes, saveToHistory } = shapeActions;

  const saveDesign = async (formValues) => {
    const errors = validateDesignValues(formValues);
    if (Object.keys(errors).length > 0) {
      setSubmitErrors(errors);
      const message =
        errors.name ||
        errors.description ||
        errors.notes ||
        errors.shapes ||
        errors.base;
      setSaveMessage(`Save failed: ${message}`);
      throw new Error(message);
    }

    setSubmitErrors({});
    const name = formValues.name.trim();
    setIsSaving(true);
    setSaveMessage(null);

    try {
      const payload = buildDesignPayload({
        name,
        description: formValues.description,
        notes: formValues.notes,
      });

      const savedDesign = currentDesignId
        ? await updateBlockDesign(currentDesignId, payload)
        : await createBlockDesign(payload);

      setCurrentDesignId(savedDesign.id);
      setCurrentDesignName(savedDesign.name || name);
      setSaveMessage(null);
      setSubmitErrors({});
      return savedDesign;
    } catch (error) {
      const errorMessage =
        error.errors?.name ||
        (error.errors && typeof error.errors === "object"
          ? Object.values(error.errors).flat().join(" ")
          : Array.isArray(error.details) && error.details.length > 0
            ? error.details.join(" ")
            : error.message) ||
        "Unable to save right now. Please try again.";
      setSaveMessage(`Save failed: ${errorMessage}`);
      if (error.errors && typeof error.errors === "object") {
        setSubmitErrors(error.errors);
      } else {
        setSubmitErrors({ base: errorMessage });
      }
      throw error;
    } finally {
      setIsSaving(false);
    }
  };

  const parseJsonField = (value) => {
    if (typeof value === "string") {
      try {
        return JSON.parse(value);
      } catch {
        return {};
      }
    }

    return value || {};
  };

  const openDesignForm = () => {
    setDesignFormValues({
      name:
        currentDesignName && currentDesignName !== "Untitled Quilt Block"
          ? currentDesignName
          : "",
      description: currentDesignDescription || "",
      notes: currentDesignNotes || "",
    });
    setSaveMessage(null);
    setSubmitErrors({});
    setIsDesignFormOpen(true);
  };

  const closeDesignForm = () => {
    setIsDesignFormOpen(false);
  };

  const clientValidationErrors = validateDesignValues(designFormValues);
  const validationErrors = {
    ...clientValidationErrors,
    ...submitErrors,
  };
  const isDesignFormValid = Object.keys(clientValidationErrors).length === 0;

  const handleDesignFormValuesChange = (nextValues) => {
    setDesignFormValues(nextValues);
    if (Object.keys(submitErrors).length > 0) {
      setSubmitErrors({});
    }
  };

  useEffect(() => {
    const loadDesignFromUrl = async () => {
      if (!designId) return;

      setIsLoadingDesign(true);
      setLoadError(null);

      try {
        const design = await fetchBlockDesign(designId);
        const canvasData = parseJsonField(design.canvasData);
        const settings = parseJsonField(design.settings);

        if (Array.isArray(canvasData.shapes)) {
          setShapes(canvasData.shapes);
          saveToHistory(canvasData.shapes);
        }

        if (settings && typeof settings === "object") {
          if (settings.width) {
            canvasState.setCanvasWidth(settings.width);
          }
          if (settings.height) {
            canvasState.setCanvasHeight(settings.height);
          }
          if (settings.gridMode) {
            canvasState.setGridMode(settings.gridMode);
          }
          if (typeof settings.snapToGrid === "boolean") {
            canvasState.setSnapToGrid(settings.snapToGrid);
          }
        }

        setCurrentDesignId(design.id);
        setCurrentDesignName(design.name || "Untitled Quilt Block");
        setCurrentDesignDescription(design.description || "");
        setCurrentDesignNotes(design.notes || "");
      } catch (error) {
        console.error("Failed to load design:", error);
        setLoadError(error.message || "Failed to load design");
      } finally {
        setIsLoadingDesign(false);
      }
    };

    loadDesignFromUrl();
  }, [designId]);

  return {
    currentDesignId,
    currentDesignName,
    currentDesignDescription,
    currentDesignNotes,
    designFormValues,
    setDesignFormValues: handleDesignFormValuesChange,
    isDesignFormOpen,
    openDesignForm,
    closeDesignForm,
    isDesignFormValid,
    validationErrors,
    isSaving,
    saveMessage,
    saveDesign,
    isLoadingDesign,
    loadError,
  };
}
