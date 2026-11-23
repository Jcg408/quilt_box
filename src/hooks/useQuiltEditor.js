import { useState } from "react";
import { useQuiltBoardState } from "./useQuiltBoardState.js";
import { useQuiltBoardSelection } from "./useQuiltBoardSelection.js";
import { useQuiltDesignSave } from "./useQuiltDesignSave.js";
import { useKeyboardShortcuts } from "./useKeyboardShortcuts.js";

export function useQuiltEditor(stageRef) {
  const boardState = useQuiltBoardState();

  const {
    layoutMatrix,
    rows,
    columns,
    cellSizeInches,
    bindingWidthInches,
    bindingFillType,
    bindingFillValue,
    backgroundFillType,
    backgroundFillValue,
    cellFillType,
    cellFillValue,
    gridMode,
    showCenterGuides,
    blockThumbnails,
    blockDesigns,
    currentQuiltId: loadedQuiltId,
    quiltName,
    quiltNotes,
    selectedCell,
    selectedCellRange,
    setSelectedCellRange,
    onUpdateBoardDimension,
    onUpdateBoardAppearance,
    onCellClick,
    applyRecentColor,
    addBlockPlacement,
    fillCell,
    fillSelectedCells,
    clearBoard,
    undo,
    redo,
    canUndo,
    canRedo,
    canClearBoard,
    onZoomIn,
    onZoomOut,
    onToggleGridMode,
    onToggleShowCenterGuides,
    setLayoutMatrix,
    moveBlockPlacement,
    updateBlockRotation,
    updateBlockFlipHorizontal,
    updateBlockFlipVertical,
    removeBlockPlacement,
    isSelecting,
    beginCellSelection,
    updateCellSelection,
    endCellSelection,
    clearCellSelection,
  } = boardState;

  const selectionState = useQuiltBoardSelection(
    layoutMatrix,
    rows,
    columns,
    blockDesigns,
    setLayoutMatrix,
  );

  const {
    selectedBlockInstanceIds,
    selectedBlockPlacements,
    copiedBlockPlacement,
    copiedBlockPlacements,
    pasteTargetCell,
    isPasteTargetMode,
    selectBlockPlacement,
    copyBlockPlacement,
    pasteBlockPlacement,
    beginPasteTargetMode,
    cancelPasteTargetMode,
    deselectBlockPlacement,
    setPasteTargetCell,
  } = selectionState;

  const {
    currentQuiltId,
    currentQuiltName,
    currentQuiltNotes,
    designFormValues,
    handleDesignFormValuesChange,
    isDesignFormOpen,
    openDesignForm,
    closeDesignForm,
    isDesignFormValid,
    validationErrors,
    isSavingDesign,
    saveMessage,
    saveQuiltDesign,
  } = useQuiltDesignSave(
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
    loadedQuiltId,
    quiltName,
    quiltNotes,
  );

  const [selectedBlockId, setSelectedBlockId] = useState(null);
  const [placementRow, setPlacementRow] = useState(1);
  const [placementCol, setPlacementCol] = useState(1);
  const [snapToGrid, setSnapToGrid] = useState(false);

  const selectedBlockPlacement =
    selectedBlockInstanceIds[0] && layoutMatrix.blocks
      ? layoutMatrix.blocks.find(
          (placement) =>
            String(placement.instanceId) === String(selectedBlockInstanceIds[0]),
        )
      : null;

  const selectedBlockName =
    selectedBlockPlacement?.blockDesignId && blockDesigns
      ? (() => {
          const design = blockDesigns.find((designItem) => {
            const id = designItem?.id ?? designItem?.blockDesignId;
            return String(id) === String(selectedBlockPlacement.blockDesignId);
          });
          return design?.name || "Saved block";
        })()
      : null;

  const onSnapToggle = () => {
    setSnapToGrid((current) => !current);
  };

  const pasteCopiedBlockPlacement = () => {
    pasteBlockPlacement();
  };

  const handleBlockClick = (instanceId, additive = false) => {
    clearCellSelection();

    if (
      !additive &&
      selectedBlockInstanceIds.length === 1 &&
      selectedBlockInstanceIds[0] === String(instanceId)
    ) {
      deselectBlockPlacement();
      return;
    }

    selectBlockPlacement(instanceId, additive);
  };

  const handleBoardCellClick = (row, col) => {
    if (isPasteTargetMode) {
      setPasteTargetCell({ row, col });
      return;
    }

    deselectBlockPlacement();
    onCellClick(row, col);
  };

  const handleEscape = () => {
    if (isPasteTargetMode) {
      cancelPasteTargetMode();
      return;
    }

    deselectBlockPlacement();
  };

  const moveSelectedBlockPlacements = (dx, dy) => {
    if (!selectedBlockInstanceIds.length) return;

    selectedBlockInstanceIds.forEach((instanceId) => {
      const placement = layoutMatrix.blocks.find(
        (block) => String(block.instanceId) === String(instanceId),
      );

      if (!placement) return;

      moveBlockPlacement(
        instanceId,
        (Number(placement.row) ?? 0) + dy,
        (Number(placement.col) ?? 0) + dx,
      );
    });
  };

  const selectAllBlockPlacements = () => {
    if (!layoutMatrix.blocks.length) return;
    const ids = layoutMatrix.blocks
      .map((placement) => placement.instanceId)
      .filter(Boolean);
    if (!ids.length) return;
    ids.forEach((instanceId) => selectBlockPlacement(instanceId, true));
  };

  const handleFlipHorizontal = () => {
    selectedBlockInstanceIds.forEach((instanceId) => {
      updateBlockFlipHorizontal(instanceId);
    });
  };

  const handleFlipVertical = () => {
    selectedBlockInstanceIds.forEach((instanceId) => {
      updateBlockFlipVertical(instanceId);
    });
  };

  const handleSpacebarDeselect = () => {
    if (selectedBlockInstanceIds.length > 0) {
      deselectBlockPlacement();
    }
  };

  useKeyboardShortcuts({
    selectedIds: selectedBlockInstanceIds,
    copiedShapes: copiedBlockPlacements,
    onDelete: () => {
      selectedBlockInstanceIds.forEach((instanceId) => {
        removeBlockPlacement(instanceId);
      });
    },
    onCopy: copyBlockPlacement,
    onPaste: pasteCopiedBlockPlacement,
    onFill: fillSelectedCells,
    onUndo: undo,
    onRedo: redo,
    onSelectAll: selectAllBlockPlacements,
    onEscape: handleEscape,
    onTransform: () => {},
    onMove: moveSelectedBlockPlacements,
    onSpacebar: handleSpacebarDeselect,
  });

  return {
    layoutMatrix,
    rows,
    columns,
    cellSizeInches,
    bindingWidthInches,
    bindingFillType,
    bindingFillValue,
    backgroundFillType,
    backgroundFillValue,
    cellFillType,
    cellFillValue,
    gridMode,
    showCenterGuides,
    blockThumbnails,
    blockDesigns,
    selectedBlockInstanceId: selectedBlockInstanceIds[0] ?? null,
    selectedBlockInstanceIds,
    selectedBlockPlacements,
    copiedBlockPlacement,
    copiedBlockPlacements,
    pasteTargetCell,
    selectedCell,
    selectedCellRange,
    currentQuiltId,
    currentQuiltName,
    currentQuiltNotes,
    designFormValues,
    setDesignFormValues: handleDesignFormValuesChange,
    isDesignFormOpen,
    openDesignForm,
    closeDesignForm,
    isDesignFormValid,
    validationErrors,
    isSavingDesign,
    saveMessage,
    saveQuiltDesign,
    onUpdateBoardDimension,
    onUpdateBoardAppearance,
    onToggleGridMode,
    onToggleShowCenterGuides,
    onCellClick,
    applyRecentColor,
    deselectBlockPlacement,
    selectBlockPlacement,
    copyBlockPlacement,
    pasteBlockPlacement,
    beginPasteTargetMode,
    cancelPasteTargetMode,
    isPasteTargetMode,
    moveBlockPlacement,
    updateBlockRotation,
    updateBlockFlipHorizontal,
    updateBlockFlipVertical,
    removeBlockPlacement,
    addBlockPlacement,
    fillCell,
    fillSelectedCells,
    selectedCellRange,
    isSelecting,
    beginCellSelection,
    updateCellSelection,
    endCellSelection,
    setSelectedCellRange,
    clearCellSelection,
    clearBoard,
    onZoomIn,
    onZoomOut,
    setPasteTargetCell,
    undo,
    redo,
    canUndo,
    canRedo,
    canClearBoard,

    // New properties from merged logic
    selectedBlockId,
    placementRow,
    placementCol,
    snapToGrid,
    selectedBlockPlacement,
    selectedBlockName,
    setSelectedBlockId,
    setPlacementRow,
    setPlacementCol,
    handleBlockClick,
    handleBoardCellClick,
    handleEscape,
    moveSelectedBlockPlacements,
    selectAllBlockPlacements,
    handleFlipHorizontal,
    handleFlipVertical,
    handleSpacebarDeselect,
    onSnapToggle,
    pasteCopiedBlockPlacement,
  };
}
