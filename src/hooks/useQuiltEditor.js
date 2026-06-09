import { useRef, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useCanvasState } from "./useCanvasState.js";
import { useShapeSelection } from "./useShapeSelection.js";
import { useShapeOperations } from "./useShapeOperations.js";
import { useKeyboardShortcuts } from "./useKeyboardShortcuts.js";
import { createDesign, updateDesign, fetchDesign } from "../api/designsApi.js";

export function useQuiltEditor(stageRef) {
  const { designId } = useParams();
  const [pathEditMode, setPathEditMode] = useState(false);
  const [pathAddMode, setPathAddMode] = useState(false);
  const [isLoadingDesign, setIsLoadingDesign] = useState(false);
  const [loadError, setLoadError] = useState(null);

  const canvasState = useCanvasState();
  const selection = useShapeSelection();
  const shapeOperations = useShapeOperations(selection.clearSelection);

  const {
    shapes,
    copiedShapes,
    canUndo,
    addShape,
    updateShapeById,
    deleteSelected,
    copySelected,
    paste,
    undo,
    flipHorizontal,
    flipVertical,
    bringToFront,
    sendToBack,
    bringForward,
    sendBackward,
    moveSelected,
    convertToPath,
    handleDragMove,
    handleDragEnd,
    handleTransformEnd,
    handleGroupDragEnd,
    handleGroupTransformEnd,
    setShapes,
    saveToHistory,
  } = shapeOperations;

  const {
    selectedIds,
    transformingIds,
    handleSelect,
    handleDoubleClick,
    handleDeselect,
    selectAll,
    exitTransform,
    enterTransform,
    clearSelection,
    setSelectedIds,
    setTransformingIds,
  } = selection;

  const pasteShapes = () => paste(setSelectedIds);

  const transformerRef = useRef(null);
  const groupRef = useRef(null);
  const shapeRefs = useRef({});

  const selectedShape =
    selectedIds.length === 1
      ? shapes.find((shape) => shape.id === selectedIds[0])
      : null;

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

  const generateThumbnail = (stageRef) => {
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

  const buildDesignPayload = ({ name, description, notes, stageRef }) => ({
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
    },
    metadata: {
      savedAt: new Date().toISOString(),
    },
    thumbnail: generateThumbnail(stageRef), // add thumbnail data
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
        stageRef,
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

  // Load design from URL parameter if present
  useEffect(() => {
    const loadDesignFromUrl = async () => {
      if (!designId) return;

      setIsLoadingDesign(true);
      setLoadError(null);

      try {
        const design = await fetchDesign(designId);
        const canvasData = parseJsonField(design.canvas_data);
        const settings = parseJsonField(design.settings);

        // Load shapes
        if (Array.isArray(canvasData.shapes)) {
          setShapes(canvasData.shapes);
          saveToHistory(canvasData.shapes);
        }

        // Load canvas settings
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
        }

        // Set design metadata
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

  const addShapeAndSelect = (type) => {
    const newId = addShape(type);
    setSelectedIds([newId]);
    setTransformingIds([]);
  };

  const enterPathMode = (newMode) => {
    if (selectedIds.length !== 1) return;

    const selectedShape = shapes.find((shape) => shape.id === selectedIds[0]);
    if (!selectedShape) return;

    const setModes = () => {
      setPathEditMode(newMode === "edit");
      setPathAddMode(newMode === "add");
    };

    if (selectedShape.type !== "path") {
      convertToPath(selectedIds, setSelectedIds);
      setTimeout(() => setModes(), 0);
    } else {
      setModes();
    }

    exitTransform();
  };

  const togglePathEdit = () => {
    if (pathEditMode) {
      setPathEditMode(false);
    } else {
      setPathAddMode(false);
      enterPathMode("edit");
    }
  };

  const toggleAddPath = () => {
    if (pathAddMode) {
      setPathAddMode(false);
    } else {
      setPathEditMode(false);
      enterPathMode("add");
    }
  };

  const handleUndo = () => {
    undo();
    setPathEditMode(false);
    setPathAddMode(false);
  };

  const handleTransformStart = (e) => {
    if (transformerRef.current) {
      const anchorName = transformerRef.current.getActiveAnchor();
      if (anchorName === "rotater") {
        const container = e.target.getStage().container();
        container.style.cursor = "grabbing";
      }
    }
  };

  const handleTransformEndCursor = (e) => {
    const container = e.target.getStage().container();
    container.style.cursor = "default";
  };

  useKeyboardShortcuts({
    shapes,
    selectedIds,
    copiedShapes,
    pathEditMode,
    onDelete: () => deleteSelected(selectedIds),
    onCopy: () => copySelected(selectedIds),
    onPaste: () => paste(setSelectedIds),
    onUndo: handleUndo,
    onSelectAll: () => selectAll(shapes),
    onEscape: exitTransform,
    onEnter: enterTransform,
    onMove: (dx, dy) =>
      moveSelected(
        selectedIds,
        dx,
        dy,
        shapeRefs,
        canvasState.canvasWidth,
        canvasState.canvasHeight,
      ),
  });

  useEffect(() => {
    if (transformingIds.length > 0 && transformerRef.current) {
      if (transformingIds.length > 1 && groupRef.current) {
        transformerRef.current.nodes([groupRef.current]);
        transformerRef.current.getLayer().batchDraw();
      } else {
        const transformingNodes = transformingIds
          .map((id) => shapeRefs.current[id])
          .filter((node) => node);
        if (transformingNodes.length > 0) {
          transformerRef.current.nodes(transformingNodes);
          transformerRef.current.getLayer().batchDraw();
        }
      }
    }
  }, [transformingIds]);

  useEffect(() => {
    if (!selectedShape && (pathEditMode || pathAddMode)) {
      setPathEditMode(false);
      setPathAddMode(false);
    }

    if (selectedShape?.type !== "path" && (pathEditMode || pathAddMode)) {
      setPathEditMode(false);
      setPathAddMode(false);
    }
  }, [selectedShape, pathEditMode, pathAddMode]);

  return {
    ...canvasState,
    shapes,
    copiedShapes,
    canUndo,
    pathEditMode,
    pathAddMode,
    selectedIds,
    transformingIds,
    selectedShape,
    transformerRef,
    groupRef,
    shapeRefs,
    addShapeAndSelect,
    updateShapeById,
    deleteSelected,
    copySelected,
    pasteShapes,
    handleUndo,
    flipHorizontal,
    flipVertical,
    bringToFront,
    sendToBack,
    bringForward,
    sendBackward,
    handleSelect,
    handleDoubleClick,
    handleDeselect,
    handleTransformStart,
    handleTransformEndCursor,
    handleDragMove,
    handleDragEnd,
    handleTransformEnd,
    handleGroupDragEnd,
    handleGroupTransformEnd,
    togglePathEdit,
    toggleAddPath,
    exitTransform,
    enterTransform,
    clearSelection,
    setSelectedIds,
    currentDesignId,
    currentDesignName,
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
