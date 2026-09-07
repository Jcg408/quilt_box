import { useEffect, useMemo, useState } from "react";
import {
  copyBlockPlacement as copyBlockPlacementHelper,
  pasteBlockPlacement as pasteBlockPlacementHelper,
  copyBlockPlacements as copyBlockPlacementsHelper,
  pasteBlockPlacements as pasteBlockPlacementsHelper,
} from "../utils/copyPasteUtils.js";

export function useQuiltBoardSelection(layoutMatrix, rows, columns, blockDesigns, setLayoutMatrix) {
  const [selectedBlockInstanceIds, setSelectedBlockInstanceIds] = useState([]);
  const [copiedBlockPlacements, setCopiedBlockPlacements] = useState([]);
  const [pasteTargetCell, setPasteTargetCell] = useState(null);
  const [isPasteTargetMode, setIsPasteTargetMode] = useState(false);

  const resetSelectionState = () => {
    setSelectedBlockInstanceIds([]);
    setCopiedBlockPlacements([]);
    setPasteTargetCell(null);
    setIsPasteTargetMode(false);
  };

  useEffect(() => {
    if (layoutMatrix.blocks.length === 0) {
      resetSelectionState();
    }
  }, [layoutMatrix.blocks]);

  const copiedBlockPlacement = copiedBlockPlacements[0] ?? null;

  const selectedBlockPlacements = useMemo(
    () =>
      layoutMatrix.blocks.filter((placement) =>
        selectedBlockInstanceIds.includes(placement.instanceId),
      ),
    [layoutMatrix.blocks, selectedBlockInstanceIds],
  );

  const selectBlockPlacement = (instanceId, additive = false) => {
    if (!instanceId) {
      setSelectedBlockInstanceIds([]);
      return;
    }

    setSelectedBlockInstanceIds((current) => {
      const alreadySelected = current.some((id) => String(id) === String(instanceId));

      if (!additive) {
        if (alreadySelected && current.length > 1) {
          return current;
        }
        return [instanceId];
      }

      if (alreadySelected) {
        return current.filter((id) => String(id) !== String(instanceId));
      }

      return [...current, instanceId];
    });
  };

  const clearPasteTargetCell = () => setPasteTargetCell(null);

  const copyBlockPlacement = () => {
    if (selectedBlockInstanceIds.length === 0) return;

    const selectedPlacements = layoutMatrix.blocks.filter((placement) =>
      selectedBlockInstanceIds.includes(placement.instanceId),
    );
    if (selectedPlacements.length === 0) return;

    clearPasteTargetCell();
    setIsPasteTargetMode(true);

    if (selectedPlacements.length === 1) {
      setCopiedBlockPlacements([copyBlockPlacementHelper(selectedPlacements[0])]);
    } else {
      setCopiedBlockPlacements(copyBlockPlacementsHelper(selectedPlacements));
    }
  };

  const pasteBlockPlacement = (row, col) => {
    if (!copiedBlockPlacements.length) return;

    const targetRow = row ?? pasteTargetCell?.row;
    const targetCol = col ?? pasteTargetCell?.col;
    if (targetRow === undefined || targetRow === null) return;
    if (targetCol === undefined || targetCol === null) return;

    const result =
      copiedBlockPlacements.length > 1
        ? pasteBlockPlacementsHelper(
            layoutMatrix,
            copiedBlockPlacements,
            rows,
            columns,
            blockDesigns,
            targetRow,
            targetCol,
            1,
          )
        : pasteBlockPlacementHelper(
            layoutMatrix,
            copiedBlockPlacements[0],
            rows,
            columns,
            blockDesigns,
            targetRow,
            targetCol,
            1,
          );

    if (!result) return;

    setLayoutMatrix(result.layoutMatrix);
    setCopiedBlockPlacements([]);
    setPasteTargetCell(null);
    setIsPasteTargetMode(false);
    setSelectedBlockInstanceIds(result.instanceIds || [result.instanceId]);

    return result.layoutMatrix;
  };

  const beginPasteTargetMode = () => {
    if (!copiedBlockPlacements.length) return;
    setIsPasteTargetMode(true);
  };

  const cancelPasteTargetMode = () => {
    setIsPasteTargetMode(false);
    clearPasteTargetCell();
  };

  const deselectBlockPlacement = () => {
    resetSelectionState();
  };

  return {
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
    setCopiedBlockPlacements,
    setPasteTargetCell,
  };
}
