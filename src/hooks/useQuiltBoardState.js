import { useQuiltBoardLayout } from "./useQuiltBoardLayout.js";
import { useQuiltBoardAppearance } from "./useQuiltBoardAppearance.js";
import { useQuiltBoardCells } from "./useQuiltBoardCells.js";

export function useQuiltBoardState() {
  const layoutState = useQuiltBoardLayout();
  const appearanceState = useQuiltBoardAppearance(layoutState.designAppearance);
  const cellsState = useQuiltBoardCells(
    layoutState.layoutMatrix,
    layoutState.setLayoutMatrix,
    layoutState.columns,
    appearanceState.cellFillType,
    appearanceState.cellFillValue,
  );

  return {
    ...layoutState,
    ...appearanceState,
    ...cellsState,
  };
}
