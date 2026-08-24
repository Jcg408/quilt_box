import { useState } from "react";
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

  const onCellClick = (row, col) => {
    setSelectedCell({ row, col });
    setSelectedCellRange({
      start: { row, col },
      end: { row, col },
    });

    setLayoutMatrix((current) => {
      const cells = current.cells.slice();
      while (cells.length <= row) {
        cells.push(Array(columns).fill(null));
      }
      const rowCells = cells[row] ? [...cells[row]] : Array(columns).fill(null);

      if (isCellCoveredByBlock(row, col, current.blocks)) {
        return current;
      }

      rowCells[col] = {
        type: "fill",
        fillType: cellFillType,
        fill: cellFillType === "color" ? cellFillValue.color : undefined,
        fillImageUrl: cellFillType === "fabric" ? cellFillValue.url : undefined,
      };
      cells[row] = rowCells;

      return {
        ...current,
        cells,
      };
    });
  };

  const fillSelectedCells = () => {
    if (!selectedCellRange) return;

    const startRow = Math.min(
      selectedCellRange.start.row,
      selectedCellRange.end.row,
    );
    const endRow = Math.max(
      selectedCellRange.start.row,
      selectedCellRange.end.row,
    );
    const startCol = Math.min(
      selectedCellRange.start.col,
      selectedCellRange.end.col,
    );
    const endCol = Math.max(
      selectedCellRange.start.col,
      selectedCellRange.end.col,
    );

    let updatedLayoutMatrix = layoutMatrix;
    for (let row = startRow; row <= endRow; row += 1) {
      for (let col = startCol; col <= endCol; col += 1) {
        updatedLayoutMatrix = {
          ...updatedLayoutMatrix,
          cells: updatedLayoutMatrix.cells.slice(),
        };
        const cells = updatedLayoutMatrix.cells;
        while (cells.length <= row) {
          cells.push(Array(columns).fill(null));
        }

        const rowCells = cells[row]
          ? [...cells[row]]
          : Array(columns).fill(null);
        rowCells[col] = {
          type: "fill",
          fillType: cellFillType,
          fill: cellFillType === "color" ? cellFillValue.color : undefined,
          fillImageUrl:
            cellFillType === "fabric" ? cellFillValue.url : undefined,
        };
        cells[row] = rowCells;
        updatedLayoutMatrix.cells = cells;
      }
    }

    setLayoutMatrix(updatedLayoutMatrix);
    setSelectedCellRange(null);
  };

  const applyRecentColor = (color, target) => {
    if (target === "background") {
      return;
    }

    if (selectedCell) {
      setCellFillAt(selectedCell.row, selectedCell.col, "color", { color });
    }
  };

  const fillCell = (
    row,
    col,
    fill = { type: "fill", fillType: "color", fill: "#f4f4f4" },
  ) => {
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
  };

  return {
    selectedCell,
    selectedCellRange,
    setSelectedCellRange,
    onCellClick,
    fillSelectedCells,
    applyRecentColor,
    fillCell,
    clearCellSelection,
  };
}
