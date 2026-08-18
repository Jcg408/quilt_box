import { useEffect, useState } from "react";
import { fetchBlockDesigns } from "../api/blockDesignsApi.js";
import { PIXELS_PER_INCH } from "../utils/constants.js";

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
  const [blockDesigns, setBlockDesigns] = useState([]);

  const parseJsonField = (value) => {
    if (value == null) return null;
    if (typeof value === "string") {
      try {
        return JSON.parse(value);
      } catch {
        return null;
      }
    }
    return typeof value === "object" ? value : null;
  };

  const parsePositiveInteger = (value) => {
    const number = Number(value);
    if (!Number.isFinite(number)) return null;
    return Math.max(1, Math.floor(number));
  };

  const parseNonNegativeInteger = (value) => {
    const number = Number(value);
    if (!Number.isFinite(number)) return null;
    return Math.max(0, Math.floor(number));
  };

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const toCellCount = (value) => {
    const number = Number(value);
    if (!Number.isFinite(number)) return null;
    const positive = Math.max(1, Math.floor(number));
    if (positive % PIXELS_PER_INCH === 0) {
      return positive / PIXELS_PER_INCH;
    }
    return positive;
  };

  const findBlockDesign = (blockDesignId) => {
    if (!blockDesignId) return null;
    return (
      blockDesigns.find((design) => {
        const id = design?.id ?? design?.block_design_id;
        return String(id) === String(blockDesignId);
      }) || null
    );
  };

  const getBlockSize = (block) => {
    const blockSettings = parseJsonField(block.settings) || {};
    let width =
      toCellCount(block.width) ||
      toCellCount(blockSettings.width) ||
      toCellCount(blockSettings.canvasWidth) ||
      toCellCount(blockSettings.canvas_width);
    let height =
      toCellCount(block.height) ||
      toCellCount(blockSettings.height) ||
      toCellCount(blockSettings.canvasHeight) ||
      toCellCount(blockSettings.canvas_height);

    if ((!width || !height) && block.block_design_id) {
      const savedDesign = findBlockDesign(block.block_design_id);
      if (savedDesign) {
        const savedSettings = parseJsonField(savedDesign.settings) || {};
        width =
          width ||
          toCellCount(savedDesign.width) ||
          toCellCount(savedSettings.width) ||
          toCellCount(savedSettings.canvasWidth) ||
          toCellCount(savedSettings.canvas_width);
        height =
          height ||
          toCellCount(savedDesign.height) ||
          toCellCount(savedSettings.height) ||
          toCellCount(savedSettings.canvasHeight) ||
          toCellCount(savedSettings.canvas_height);
      }
    }

    return {
      width: width || 4,
      height: height || 4,
    };
  };

  const normalizeBlockPlacement = (block) => {
    const row = parseNonNegativeInteger(block.row) ?? 0;
    const col = parseNonNegativeInteger(block.col) ?? 0;
    const { width, height } = getBlockSize(block);

    const normalizedRow = clamp(row, 0, rows - 1);
    const normalizedCol = clamp(col, 0, columns - 1);
    const normalizedWidth = clamp(width, 1, columns - normalizedCol);
    const normalizedHeight = clamp(height, 1, rows - normalizedRow);

    return {
      row: normalizedRow,
      col: normalizedCol,
      width: normalizedWidth,
      height: normalizedHeight,
    };
  };

  useEffect(() => {
    const loadBlockThumbnails = async () => {
      try {
        const designs = await fetchBlockDesigns();

        setBlockDesigns(designs);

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
      const blockDesignId =
        block.block_design_id ?? block.id ?? block.design_id;
      const firstAvailableId = Object.keys(blockThumbnails)[0];
      const placement = normalizeBlockPlacement(block);
      const normalizedBlock = {
        ...placement,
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
    blockDesigns,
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
