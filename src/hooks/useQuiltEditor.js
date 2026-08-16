import { useEffect, useState } from "react";
import { fetchBlockDesigns } from "../api/blockDesignsApi.js";

const DEFAULT_LAYOUT_MATRIX = {
  cells: [],
  blocks: [],
};

export function useQuiltEditor() {
  const [layoutMatrix, setLayoutMatrix] = useState(DEFAULT_LAYOUT_MATRIX);
  const [rows, setRows] = useState(16);
  const [columns, setColumns] = useState(16);
  const [cellSizeInches, setCellSizeInches] = useState(4.0);
  const [bindingWidthInches, setBindingWidthInches] = useState(0.0);
  const [bindingFillType] = useState("color");
  const [bindingFillValue] = useState({ color: "#000000" });
  const [backgroundFillType] = useState("color");
  const [backgroundFillValue] = useState({ color: "#ffffff" });
  const [gridMode, setGridMode] = useState("full");
  const [showCenterGuides, setShowCenterGuides] = useState(false);
  const [blockThumbnails, setBlockThumbnails] = useState({});

  useEffect(() => {
    const loadBlockThumbnails = async () => {
      try {
        const designs = await fetchBlockDesigns();

        const thumbnails = designs.reduce((acc, design) => {
          const id = design?.id ?? design?.block_design_id;
          const url =
            design?.thumbnail?.url ||
            design?.thumbnail_url ||
            design?.thumbnail_download_url ||
            null;

          if (id != null && url) {
            acc[String(id)] = { url };
          }

          return acc;
        }, {});

        setBlockThumbnails(thumbnails);
      } catch (error) {
        console.error("Failed to load block thumbnails", error);
      }
    };

    loadBlockThumbnails();
  }, []);

  const onUpdateBoardDimension = (field, value) => {
    if (value == null || Number.isNaN(value)) return;

    if (field === "rows") setRows(Math.max(1, Math.floor(value)));
    if (field === "columns") setColumns(Math.max(1, Math.floor(value)));
    if (field === "cellSizeInches") setCellSizeInches(Math.max(0.5, value));
    if (field === "bindingWidthInches")
      setBindingWidthInches(Math.max(0, value));
  };

  const onToggleGridMode = () => {
    setGridMode((current) => {
      if (current === "full") return "dots";
      if (current === "dots") return "off";
      return "full";
    });
  };

  const onToggleShowCenterGuides = () => {
    setShowCenterGuides((current) => !current);
  };

  const onCellClick = (row, col) => {
    setLayoutMatrix((current) => {
      const cells = current.cells.slice();
      while (cells.length <= row) {
        cells.push(Array(columns).fill(null));
      }
      const rowCells = cells[row] ? [...cells[row]] : Array(columns).fill(null);
      rowCells[col] = rowCells[col]
        ? null
        : { type: "fill", fillType: "color", fill: "#f4f4f4" };
      cells[row] = rowCells;

      return {
        ...current,
        cells,
      };
    });
  };

  const addBlockPlacement = (block) => {
    setLayoutMatrix((current) => {
      const blockDesignId = block.block_design_id;
      const firstAvailableId = Object.keys(blockThumbnails)[0];
      const normalizedBlock = {
        ...block,
        block_design_id:
          blockDesignId && blockDesignId !== "sample-4x4"
            ? blockDesignId
            : firstAvailableId || blockDesignId,
      };

      return {
        ...current,
        blocks: [...current.blocks, normalizedBlock],
      };
    });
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

  const clearBoard = () => {
    setLayoutMatrix({ cells: [], blocks: [] });
  };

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
    blockThumbnails,
    gridMode,
    showCenterGuides,
    onUpdateBoardDimension,
    onToggleGridMode,
    onToggleShowCenterGuides,
    onCellClick,
    addBlockPlacement,
    fillCell,
    clearBoard,
  };
}
