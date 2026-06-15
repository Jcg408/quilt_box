import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { createDesign, updateDesign, fetchDesign } from "../api/designsApi.js";

export function useDesignManager(stageRef, canvasState, shapes, shapeActions) {
  const { designId } = useParams();
  const { setShapes, saveToHistory } = shapeActions;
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

  const saveDesign = async (formValues) => {
    const name = formValues.name?.trim();
    if (!name) {
      throw new Error("Design name is required.");
    }

    setIsSaving(true);
    setSaveMessage(null);

    try {
      const payload = buildDesignPayload({
        name,
        description: formValues.description,
        notes: formValues.notes,
      });

      const savedDesign = currentDesignId
        ? await updateDesign(currentDesignId, payload)
        : await createDesign(payload);

      setCurrentDesignId(savedDesign.id);
      setCurrentDesignName(savedDesign.name || name);
      setSaveMessage("Saved successfully");
      return savedDesign;
    } catch (error) {
      setSaveMessage(`Save failed: ${error.message}`);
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
    setIsDesignFormOpen(true);
  };

  const closeDesignForm = () => {
    setIsDesignFormOpen(false);
  };

  const isDesignFormValid = designFormValues.name.trim().length > 0;

  useEffect(() => {
    const loadDesignFromUrl = async () => {
      if (!designId) return;

      setIsLoadingDesign(true);
      setLoadError(null);

      try {
        const design = await fetchDesign(designId);
        const canvasData = parseJsonField(design.canvas_data);
        const settings = parseJsonField(design.settings);

        if (Array.isArray(canvasData.shapes)) {
          setShapes(canvasData.shapes);
          saveToHistory(canvasData.shapes);
        }

        if (settings) {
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
    setDesignFormValues,
    isDesignFormOpen,
    openDesignForm,
    closeDesignForm,
    isDesignFormValid,
    isSaving,
    saveMessage,
    saveDesign,
    isLoadingDesign,
    loadError,
  };
}
