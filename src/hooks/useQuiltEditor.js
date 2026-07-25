import { useCanvasState } from "./useCanvasState.js";
import { useDesignManager } from "./useDesignManager.js";
import { usePathEditing } from "./usePathEditing.js";
import { useShapeSelection } from "./useShapeSelection.js";
import { useShapeOperations } from "./useShapeOperations.js";
import { useKeyboardShortcuts } from "./useKeyboardShortcuts.js";
import { useTransformManager } from "./useTransformManager.js";

export function useQuiltEditor(stageRef, selectionOptions = {}) {
  const canvasState = useCanvasState();
  const selection = useShapeSelection(selectionOptions);
  const shapeOperations = useShapeOperations(selection.clearSelection, {
    snapToGrid: canvasState.snapToGrid,
  });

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
    customShapes,
    saveCustomShape,
    addCustomShape,
    deleteCustomShape,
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

  const {
    transformerRef,
    groupRef,
    shapeRefs,
    handleTransformStart,
    handleTransformEndCursor,
  } = useTransformManager(transformingIds);

  const selectedShape =
    selectedIds.length === 1
      ? shapes.find((shape) => shape.id === selectedIds[0])
      : null;

  const pathManager = usePathEditing({
    selectedIds,
    selectedShape,
    convertToPath,
    setSelectedIds,
    exitTransform,
    undo,
  });

  const designManager = useDesignManager(stageRef, canvasState, shapes, {
    setShapes,
    saveToHistory,
    clearSelection,
  });

  const {
    currentDesignId,
    currentDesignName,
    designFormValues,
    setDesignFormValues,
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
  } = designManager;

  const {
    pathEditMode: pathEditModeState,
    pathAddMode: pathAddModeState,
    togglePathEdit,
    toggleAddPath,
    handleUndo,
  } = pathManager;

  const addShapeAndSelect = (type) => {
    const newId = addShape(type);
    setSelectedIds([newId]);
    setTransformingIds([]);
  };

  useKeyboardShortcuts({
    shapes,
    selectedIds,
    copiedShapes,
    pathEditMode: pathEditModeState,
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

  return {
    canvas: canvasState,
    shapes,
    copiedShapes,
    canUndo,
    selection: {
      selectedIds,
      transformingIds,
      selectedShape,
      handleSelect,
      handleDoubleClick,
      handleDeselect,
      selectAll,
      exitTransform,
      enterTransform,
      clearSelection,
      setSelectedIds,
      setTransformingIds,
    },
    transform: {
      transformerRef,
      groupRef,
      shapeRefs,
      handleTransformStart,
      handleTransformEndCursor,
    },
    pathEditing: {
      pathEditMode: pathEditModeState,
      pathAddMode: pathAddModeState,
      togglePathEdit,
      toggleAddPath,
      handleUndo,
    },
    actions: {
      addShapeAndSelect,
      updateShapeById,
      deleteSelected,
      copySelected,
      pasteShapes,
      flipHorizontal,
      flipVertical,
      bringToFront,
      sendToBack,
      bringForward,
      sendBackward,
      saveCustomShape,
      addCustomShape,
      deleteCustomShape,
      customShapes,
      handleDragMove,
      handleDragEnd,
      handleTransformEnd,
      handleGroupDragEnd,
      handleGroupTransformEnd,
    },
    design: {
      currentDesignId,
      currentDesignName,
      designFormValues,
      setDesignFormValues,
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
    },
  };
}
