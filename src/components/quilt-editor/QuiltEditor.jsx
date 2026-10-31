import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import QuiltBoard from "./QuiltBoard.jsx";
import QuiltEditorHeader from "./QuiltEditorHeader.jsx";
import QuiltPropertiesPanel from "./QuiltPropertiesPanel.jsx";
import QuiltDesignForm from "./QuiltDesignForm.jsx";
import { useKeyboardShortcuts } from "../../hooks/useKeyboardShortcuts.js";
import { useQuiltEditor } from "../../hooks/useQuiltEditor.js";

export default function QuiltEditor() {
  const stageRef = useRef(null);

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
    blockThumbnails,
    blockDesigns,
    gridMode,
    showCenterGuides,
    selectedBlockInstanceId,
    selectedBlockInstanceIds,
    selectedBlockPlacements,
    copiedBlockPlacement,
    copiedBlockPlacements,
    pasteTargetCell,
    selectedCellRange,
    isSelecting,
    beginCellSelection,
    updateCellSelection,
    endCellSelection,
    clearCellSelection,
    currentQuiltId,
    currentQuiltName,
    currentQuiltNotes,
    designFormValues,
    setDesignFormValues,
    isDesignFormOpen,
    openDesignForm,
    closeDesignForm,
    isDesignFormValid,
    validationErrors,
    isSavingDesign,
    saveMessage,
    saveQuiltDesign,
    applyRecentColor,
    onToggleGridMode,
    onToggleShowCenterGuides,
    onZoomIn,
    onZoomOut,
    onUpdateBoardDimension,
    onUpdateBoardAppearance,
    onCellClick,
    deselectBlockPlacement,
    selectBlockPlacement,
    copyBlockPlacement,
    pasteBlockPlacement,
    beginPasteTargetMode,
    cancelPasteTargetMode,
    isPasteTargetMode,
    setPasteTargetCell,
    moveBlockPlacement,
    updateBlockRotation,
    removeBlockPlacement,
    addBlockPlacement,
    fillCell,
    fillSelectedCells,
    clearBoard,
    undo,
    redo,
    canUndo,
    canRedo,
    canClearBoard,
  } = useQuiltEditor(stageRef);

  const [selectedBlockId, setSelectedBlockId] = useState(null);
  const [placementRow, setPlacementRow] = useState(1);
  const [placementCol, setPlacementCol] = useState(1);
  const [snapToGrid, setSnapToGrid] = useState(false);

  useEffect(() => {
    if (!selectedBlockId && blockDesigns.length > 0) {
      const firstId = blockDesigns[0]?.id ?? blockDesigns[0]?.blockDesignId;
      setSelectedBlockId(firstId || null);
    }
  }, [blockDesigns, selectedBlockId]);

  const navigate = useNavigate();

  const selectedBlockPlacement = useMemo(() => {
    if (!selectedBlockInstanceId) return null;
    return layoutMatrix.blocks.find(
      (placement) => String(placement.instanceId) === String(selectedBlockInstanceId),
    );
  }, [layoutMatrix.blocks, selectedBlockInstanceId]);

  const selectedBlockName = useMemo(() => {
    if (!selectedBlockPlacement?.blockDesignId) return null;
    const design = blockDesigns.find((designItem) => {
      const id = designItem?.id ?? designItem?.blockDesignId;
      return String(id) === String(selectedBlockPlacement.blockDesignId);
    });
    return design?.name || "Saved block";
  }, [blockDesigns, selectedBlockPlacement]);

  const selectedBlockIds = selectedBlockInstanceIds;

  const onSnapToggle = () => {
    setSnapToGrid((current) => !current);
  };

  const pasteCopiedBlockPlacement = () => {
    pasteBlockPlacement();
  };

  const handleBlockClick = (instanceId, additive = false) => {
    clearCellSelection();
    
    // If clicking an already-selected block (non-additive), deselect it
    if (!additive && selectedBlockInstanceIds.length === 1 && selectedBlockInstanceIds[0] === String(instanceId)) {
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
    const ids = layoutMatrix.blocks.map((placement) => placement.instanceId).filter(Boolean);
    if (!ids.length) return;
    ids.forEach((instanceId) => selectBlockPlacement(instanceId, true));
  };

  const handleSpacebarDeselect = () => {
    if (selectedBlockInstanceIds.length > 0) {
      deselectBlockPlacement();
    }
  };

  useKeyboardShortcuts({
    selectedIds: selectedBlockIds,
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
    onEnter: () => {},
    onMove: moveSelectedBlockPlacements,
    onSpacebar: handleSpacebarDeselect,
  });

  return (
    <div className="min-h-screen bg-[#a6b9ca]px-4 sm:px-6">
      <QuiltEditorHeader
        rows={rows}
        columns={columns}
        gridMode={gridMode}
        showCenterGuides={showCenterGuides}
        onToggleGridMode={onToggleGridMode}
        onToggleShowCenterGuides={onToggleShowCenterGuides}
        onZoomIn={onZoomIn}
        onZoomOut={onZoomOut}
        onUpdateBoardDimension={onUpdateBoardDimension}
        onClearBoard={clearBoard}
        canClearBoard={canClearBoard}
        onUndo={undo}
        onRedo={redo}
        canUndo={canUndo}
        canRedo={canRedo}
        onNavigateHome={() => navigate("/")}
        onOpenSaveForm={openDesignForm}
      />

      <div className="grid gap-4 sm:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="board-properties-panel">
          <QuiltPropertiesPanel
            rows={rows}
            columns={columns}
            bindingWidthInches={bindingWidthInches}
            bindingFillType={bindingFillType}
            bindingFillValue={bindingFillValue}
            backgroundFillType={backgroundFillType}
            backgroundFillValue={backgroundFillValue}
            cellFillType={cellFillType}
            cellFillValue={cellFillValue}
            blockDesigns={blockDesigns}
            selectedBlockInstanceId={selectedBlockInstanceId}
            selectedBlockInstanceIds={selectedBlockInstanceIds}
            selectedBlockId={selectedBlockId}
            selectedBlockName={selectedBlockName}
            copiedBlockPlacement={copiedBlockPlacement}
            placementRow={placementRow}
            placementCol={placementCol}
            onSelectBlock={setSelectedBlockId}
            onPlacementRowChange={setPlacementRow}
            onPlacementColChange={setPlacementCol}
            onAddBlockPlacement={() => {
              clearCellSelection();
              const instanceId = addBlockPlacement({
                row: Math.max(1, placementRow) - 1,
                col: Math.max(1, placementCol) - 1,
                blockDesignId: selectedBlockId,
              });
              deselectBlockPlacement();
            }}
            onRemoveBlockPlacement={() => {
              selectedBlockInstanceIds.forEach((instanceId) => {
                removeBlockPlacement(instanceId);
              });
              deselectBlockPlacement();
            }}
            onCopyBlockPlacement={copyBlockPlacement}
            onPasteBlockPlacement={pasteCopiedBlockPlacement}
            copiedBlockPlacements={copiedBlockPlacements}
            pasteTargetCell={pasteTargetCell}
            isPasteTargetMode={isPasteTargetMode}
            onRotateBlock={updateBlockRotation}
            selectedBlockPlacement={selectedBlockPlacement}
            onUpdateBoardDimension={onUpdateBoardDimension}
            onUpdateBoardAppearance={onUpdateBoardAppearance}
            onApplyRecentColor={applyRecentColor}
            selectedCellRange={selectedCellRange}
            onApplySelectedCellFill={fillSelectedCells}
            snapToGrid={snapToGrid}
            onSnapToggle={onSnapToggle}
          />
        </aside>

        <main
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm relative"
          onMouseDown={deselectBlockPlacement}
        >
          {selectedBlockInstanceIds.length > 0 && (
            <div className="absolute top-2 left-1/2 -translate-x-1/2 pointer-events-none z-10 rounded-xl bg-slate-700 px-2 py-1 text-xs font-semibold text-white shadow-md">
              Click to deselect or press Spacebar
            </div>
          )}
          {isPasteTargetMode && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-slate-900">
              Click the board to paste copied block(s). Press Escape to cancel.
            </div>
          )}
          <QuiltBoard
            layoutMatrix={layoutMatrix}
            rows={rows}
            columns={columns}
            cellSizeInches={cellSizeInches}
            bindingWidthInches={bindingWidthInches}
            bindingFillType={bindingFillType}
            bindingFillValue={bindingFillValue}
            backgroundFillValue={backgroundFillValue}
            blockThumbnails={blockThumbnails}
            gridMode={gridMode}
            showCenterGuides={showCenterGuides}
            selectedBlockInstanceIds={selectedBlockInstanceIds}
            selectedCellRange={selectedCellRange}
            isSelecting={isSelecting}
            onCellClick={handleBoardCellClick}
            onBlockClick={handleBlockClick}
            onBlockMove={moveBlockPlacement}
            onBoardClick={handleBoardCellClick}
            onClearSelection={deselectBlockPlacement}
            onBeginCellSelection={beginCellSelection}
            onUpdateCellSelection={updateCellSelection}
            onEndCellSelection={endCellSelection}
            stageRef={stageRef}
          />
        </main>
      </div>
      {isDesignFormOpen && (
        <QuiltDesignForm
          values={designFormValues}
          onChange={setDesignFormValues}
          onSubmit={async (values) => {
            try {
              await saveQuiltDesign(values);
              closeDesignForm();
            } catch {
              // keep modal open to let the user fix validation issues
            }
          }}
          onClose={closeDesignForm}
          isSaving={isSavingDesign}
          isValid={isDesignFormValid}
          validationErrors={validationErrors}
          errorMessage={saveMessage?.startsWith("Save failed") ? saveMessage : null}
        />
      )}
    </div>
  );
}
