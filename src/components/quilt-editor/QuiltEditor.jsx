import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import QuiltBoard from "./QuiltBoard.jsx";
import QuiltEditorHeader from "./QuiltEditorHeader.jsx";
import QuiltPropertiesPanel from "./QuiltPropertiesPanel.jsx";
import QuiltDesignForm from "./QuiltDesignForm.jsx";
import { useQuiltEditor } from "../../hooks/useQuiltEditor.js";

export default function QuiltEditor() {
  const stageRef = useRef(null);
  const navigate = useNavigate();

  const logic = useQuiltEditor(stageRef);

  useEffect(() => {
    if (!logic.selectedBlockId && logic.blockDesigns.length > 0) {
      const firstId =
        logic.blockDesigns[0]?.id ?? logic.blockDesigns[0]?.blockDesignId;
      logic.setSelectedBlockId(firstId || null);
    }
  }, [logic.blockDesigns, logic.selectedBlockId, logic.setSelectedBlockId]);

  return (
    <div className="min-h-screen bg-[#a6b9ca]px-4 sm:px-6">
      <QuiltEditorHeader
        rows={logic.rows}
        columns={logic.columns}
        gridMode={logic.gridMode}
        showCenterGuides={logic.showCenterGuides}
        onToggleGridMode={logic.onToggleGridMode}
        onToggleShowCenterGuides={logic.onToggleShowCenterGuides}
        onZoomIn={logic.onZoomIn}
        onZoomOut={logic.onZoomOut}
        onUpdateBoardDimension={logic.onUpdateBoardDimension}
        onClearBoard={logic.clearBoard}
        canClearBoard={logic.canClearBoard}
        onUndo={logic.undo}
        onRedo={logic.redo}
        canUndo={logic.canUndo}
        canRedo={logic.canRedo}
        onNavigateHome={() => navigate("/")}
        onOpenSaveForm={logic.openDesignForm}
      />

      <div className="grid gap-4 sm:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="board-properties-panel">
          <QuiltPropertiesPanel
            rows={logic.rows}
            columns={logic.columns}
            bindingWidthInches={logic.bindingWidthInches}
            bindingFillType={logic.bindingFillType}
            bindingFillValue={logic.bindingFillValue}
            backgroundFillType={logic.backgroundFillType}
            backgroundFillValue={logic.backgroundFillValue}
            cellFillType={logic.cellFillType}
            cellFillValue={logic.cellFillValue}
            blockDesigns={logic.blockDesigns}
            selectedBlockInstanceId={logic.selectedBlockInstanceId}
            selectedBlockInstanceIds={logic.selectedBlockInstanceIds}
            selectedBlockId={logic.selectedBlockId}
            selectedBlockName={logic.selectedBlockName}
            copiedBlockPlacement={logic.copiedBlockPlacement}
            placementRow={logic.placementRow}
            placementCol={logic.placementCol}
            onSelectBlock={logic.setSelectedBlockId}
            onPlacementRowChange={logic.setPlacementRow}
            onPlacementColChange={logic.setPlacementCol}
            onAddBlockPlacement={() => {
              logic.clearCellSelection();
              const instanceId = logic.addBlockPlacement({
                row: Math.max(1, logic.placementRow) - 1,
                col: Math.max(1, logic.placementCol) - 1,
                blockDesignId: logic.selectedBlockId,
              });
              logic.deselectBlockPlacement();
            }}
            onRemoveBlockPlacement={() => {
              logic.selectedBlockInstanceIds.forEach((instanceId) => {
                logic.removeBlockPlacement(instanceId);
              });
              logic.deselectBlockPlacement();
            }}
            onCopyBlockPlacement={logic.copyBlockPlacement}
            onPasteBlockPlacement={logic.pasteCopiedBlockPlacement}
            copiedBlockPlacements={logic.copiedBlockPlacements}
            pasteTargetCell={logic.pasteTargetCell}
            isPasteTargetMode={logic.isPasteTargetMode}
            onRotateBlock={logic.updateBlockRotation}
            onFlipHorizontal={logic.handleFlipHorizontal}
            onFlipVertical={logic.handleFlipVertical}
            onMirror={logic.handleMirror}
            selectedBlockPlacement={logic.selectedBlockPlacement}
            onUpdateBoardDimension={logic.onUpdateBoardDimension}
            onUpdateBoardAppearance={logic.onUpdateBoardAppearance}
            onApplyRecentColor={logic.applyRecentColor}
            selectedCellRange={logic.selectedCellRange}
            onApplySelectedCellFill={logic.fillSelectedCells}
            snapToGrid={logic.snapToGrid}
            onSnapToggle={logic.onSnapToggle}
          />
        </aside>

        <main
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm relative"
          onMouseDown={logic.deselectBlockPlacement}
        >
          {logic.selectedBlockInstanceIds.length > 0 && (
            <div className="absolute top-2 left-1/2 -translate-x-1/2 pointer-events-none z-10 rounded-xl bg-slate-700 px-2 py-1 text-xs font-semibold text-white shadow-md">
              Click to deselect or press Spacebar
            </div>
          )}
          {logic.isPasteTargetMode && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-slate-900">
              Click the board to paste copied block(s). Press Escape to cancel.
            </div>
          )}
          <QuiltBoard
            layoutMatrix={logic.layoutMatrix}
            rows={logic.rows}
            columns={logic.columns}
            cellSizeInches={logic.cellSizeInches}
            bindingWidthInches={logic.bindingWidthInches}
            bindingFillType={logic.bindingFillType}
            bindingFillValue={logic.bindingFillValue}
            backgroundFillValue={logic.backgroundFillValue}
            blockThumbnails={logic.blockThumbnails}
            gridMode={logic.gridMode}
            showCenterGuides={logic.showCenterGuides}
            selectedBlockInstanceIds={logic.selectedBlockInstanceIds}
            selectedCellRange={logic.selectedCellRange}
            isSelecting={logic.isSelecting}
            onCellClick={logic.handleBoardCellClick}
            onBlockClick={logic.handleBlockClick}
            onBlockMove={logic.moveBlockPlacement}
            onBoardClick={logic.handleBoardCellClick}
            onClearSelection={logic.deselectBlockPlacement}
            onBeginCellSelection={logic.beginCellSelection}
            onUpdateCellSelection={logic.updateCellSelection}
            onEndCellSelection={logic.endCellSelection}
            stageRef={stageRef}
          />
        </main>
      </div>
      {logic.isDesignFormOpen && (
        <QuiltDesignForm
          values={logic.designFormValues}
          onChange={logic.setDesignFormValues}
          onSubmit={async (values) => {
            try {
              await logic.saveQuiltDesign(values);
              logic.closeDesignForm();
            } catch {
              // keep modal open to let the user fix validation issues
            }
          }}
          onClose={logic.closeDesignForm}
          isSaving={logic.isSavingDesign}
          isValid={logic.isDesignFormValid}
          validationErrors={logic.validationErrors}
          errorMessage={
            logic.saveMessage?.startsWith("Save failed")
              ? logic.saveMessage
              : null
          }
        />
      )}
    </div>
  );
}
