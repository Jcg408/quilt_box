import { useRef, useState } from "react";
import { isCellCoveredByBlock } from "../utils/quiltEditorHelpers.js";

export function useQuiltBoardCells(
  layoutMatrix,
  setLayoutMatrix,
  columns,
  cellFillType,
  cellFillValue,
) {
  const [selectedCell, setSelectedCell] = useState(null);
  const [selectedCellRange, setSelectedCellRange] = useState(null);
  const [isSelecting, setIsSelecting] = useState(false);

  const setCellFillAt = (row, col, fillType, value) => {
    setLayoutMatrix((current) => {
      const cells = current.cells.slice();
      while (cells.length <= row) {
        cells.push(Array(columns).fill(null));
      }
      const rowCells = cells[row] ? [...cells[row]] : Array(columns).fill(null);

      rowCells[col] = {
        type: "fill",
        fillType,
        fill: fillType === "color" ? value.color : undefined,
        fillImageUrl: fillType === "fabric" ? value.url : undefined,
      };
      cells[row] = rowCells;

      return {
        ...current,
        cells,
      };
    });
  };

  const beginCellSelection = (row, col) => {
    setSelectedCell({ row, col });
    setSelectedCellRange({ start: { row, col }, end: { row, col } });
    setIsSelecting(true);
  };

  const updateCellSelection = (row, col) => {
    if (!isSelecting) return;
    setSelectedCellRange((current) => {
      if (!current) {
        return { start: { row, col }, end: { row, col } };
      }
      return {
        ...current,
        end: { row, col },
      };
    });
  };

  const endCellSelection = () => {
    setIsSelecting(false);
  };

  const onCellClick = (row, col) => {
    setSelectedCell({ row, col });
    setSelectedCellRange({ start: { row, col }, end: { row, col } });
  };

  const getSelectedRangeBounds = () => {
    if (!selectedCellRange) return null;

    return {
      startRow: Math.min(selectedCellRange.start.row, selectedCellRange.end.row),
      endRow: Math.max(selectedCellRange.start.row, selectedCellRange.end.row),
      startCol: Math.min(selectedCellRange.start.col, selectedCellRange.end.col),
      endCol: Math.max(selectedCellRange.start.col, selectedCellRange.end.col),
    };
  };

  const fillSelectedCellsWith = (fillType, value) => {
    const bounds = getSelectedRangeBounds();
    if (!bounds) return;

    setLayoutMatrix((current) => {
      const updated = {
        ...current,
        cells: current.cells.slice(),
      };

      for (let row = bounds.startRow; row <= bounds.endRow; row += 1) {
        while (updated.cells.length <= row) {
          updated.cells.push(Array(columns).fill(null));
        }

        const rowCells = updated.cells[row] ? [...updated.cells[row]] : Array(columns).fill(null);

        for (let col = bounds.startCol; col <= bounds.endCol; col += 1) {
          rowCells[col] = {
            type: "fill",
            fillType,
            fill: fillType === "color" ? value.color : undefined,
            fillImageUrl: fillType === "fabric" ? value.url : undefined,
          };
        }

        updated.cells[row] = rowCells;
      }

      return updated;
    });

    setSelectedCellRange(null);
  };

  const fillSelectedCells = () => {
    fillSelectedCellsWith(cellFillType, cellFillValue);
  };

  const applyRecentColor = (color, target) => {
    if (target === "background") {
      return;
    }

    if (selectedCellRange) {
      fillSelectedCellsWith("color", { color });
      return;
    }

    if (selectedCell) {
      setCellFillAt(selectedCell.row, selectedCell.col, "color", { color });
    }
  };

  const fillCell = (row, col, fill = { type: "fill", fillType: "color", fill: "#9fbcd69c" }) => {
    setLayoutMatrix((current) => {
      const cells = current.cells.map((r) => [...r]);
      while (cells.length <= row) {
        cells.push(Array(columns).fill(null));
      }

      const rowCells = cells[row] ? [...cells[row]] : Array(columns).fill(null);
      rowCells[col] = fill;
      cells[row] = rowCells;

      return {
        ...current,
        cells,
      };
    });
  };

  const clearCellSelection = () => {
    setSelectedCell(null);
    setSelectedCellRange(null);
    setIsSelecting(false);
  };

  return {
    selectedCell,
    selectedCellRange,
    isSelecting,
    setSelectedCellRange,
    onCellClick,
    beginCellSelection,
    updateCellSelection,
    endCellSelection,
    fillSelectedCells,
    applyRecentColor,
    fillCell,
    clearCellSelection,
  };
}
