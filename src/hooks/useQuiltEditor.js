import { useEffect, useState } from "react";
import { fetchBlockDesigns } from "../api/blockDesignsApi.js";
import {
  parseJsonField,
  parseNonNegativeInteger,
  clamp,
  generateInstanceId,
  findBlockPlacement,
  findBlockDesign,
  getBlockSize,
  normalizeBlockPlacement,
} from "../utils/quiltEditorUtils.js";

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
  const [selectedBlockInstanceId, setSelectedBlockInstanceId] = useState(null);
  const [copiedBlockPlacement, setCopiedBlockPlacement] = useState(null);

  const ZOOM_STEP_INCHES = 0.25;
  const MIN_CELL_SIZE_INCHES = 0.5;
  const MAX_CELL_SIZE_INCHES = 12;

  const selectBlockPlacement = (instanceId) => {
    if (!instanceId) {
      setSelectedBlockInstanceId(null);
      return;
    }

    const placement = findBlockPlacement(layoutMatrix, instanceId);
    if (!placement) return;

    setSelectedBlockInstanceId(instanceId);
  };

  const copyBlockPlacement = () => {
    const selectedPlacement = findBlockPlacement(
      layoutMatrix,
      selectedBlockInstanceId,
    );
    if (!selectedPlacement) return;

    const copy = {
      ...selectedPlacement,
      instanceId: undefined,
    };
    setCopiedBlockPlacement(copy);
  };

  const pasteBlockPlacement = (row, col) => {
    if (!copiedBlockPlacement) return;

    const targetRow =
      row !== undefined && row !== null
        ? row
        : Math.min(rows - 1, (copiedBlockPlacement.row ?? 0) + 1);
    const targetCol =
      col !== undefined && col !== null
        ? col
        : Math.min(columns - 1, (copiedBlockPlacement.col ?? 0) + 1);

    const instanceId = generateInstanceId();
    setLayoutMatrix((current) => {
      const placement = normalizeBlockPlacement(
        {
          ...copiedBlockPlacement,
          row: targetRow,
          col: targetCol,
        },
        rows,
        columns,
        blockDesigns,
      );
      const newBlock = {
        ...copiedBlockPlacement,
        ...placement,
        instanceId,
      };

      return {
        ...current,
        blocks: [...current.blocks, newBlock],
      };
    });

    setSelectedBlockInstanceId(instanceId);
  };

  const moveBlockPlacement = (instanceId, row, col) => {
    setLayoutMatrix((current) => {
      const blocks = current.blocks.map((placement) => {
        if (String(placement.instanceId) !== String(instanceId)) {
          return placement;
        }

        const normalized = normalizeBlockPlacement(
          {
            ...placement,
            row,
            col,
          },
          rows,
          columns,
          blockDesigns,
        );

        return {
          ...placement,
          ...normalized,
        };
      });

      return {
        ...current,
        blocks,
      };
    });
  };

  const removeBlockPlacement = (instanceId) => {
    setLayoutMatrix((current) => ({
      ...current,
      blocks: current.blocks.filter(
        (placement) => String(placement.instanceId) !== String(instanceId),
      ),
    }));

    if (String(selectedBlockInstanceId) === String(instanceId)) {
      setSelectedBlockInstanceId(null);
    }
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
    if (field === "cellSizeInches")
      setCellSizeInches(
        clamp(value, MIN_CELL_SIZE_INCHES, MAX_CELL_SIZE_INCHES),
      );
    if (field === "bindingWidthInches")
      setBindingWidthInches(Math.max(0, value));
  };

  const onZoomIn = () => {
    setCellSizeInches((current) =>
      clamp(
        current + ZOOM_STEP_INCHES,
        MIN_CELL_SIZE_INCHES,
        MAX_CELL_SIZE_INCHES,
      ),
    );
  };

  const onZoomOut = () => {
    setCellSizeInches((current) =>
      clamp(
        current - ZOOM_STEP_INCHES,
        MIN_CELL_SIZE_INCHES,
        MAX_CELL_SIZE_INCHES,
      ),
    );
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
    deselectBlockPlacement();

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

  const deselectBlockPlacement = () => {
    setSelectedBlockInstanceId(null);
    setCopiedBlockPlacement(null);
  };

  const addBlockPlacement = (block) => {
    const instanceId = block.instanceId ?? generateInstanceId();
    setLayoutMatrix((current) => {
      const blockDesignId =
        block.block_design_id ?? block.id ?? block.design_id;
      const firstAvailableId = Object.keys(blockThumbnails)[0];
      const placement = normalizeBlockPlacement(
        block,
        rows,
        columns,
        blockDesigns,
      );
      const normalizedBlock = {
        ...placement,
        block_design_id:
          blockDesignId && blockDesignId !== "sample-4x4"
            ? blockDesignId
            : firstAvailableId || blockDesignId,
        instanceId,
      };

      return {
        ...current,
        blocks: [...current.blocks, normalizedBlock],
      };
    });

    setSelectedBlockInstanceId(instanceId);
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
    selectedBlockInstanceId,
    copiedBlockPlacement,
    onUpdateBoardDimension,
    onToggleGridMode,
    onToggleShowCenterGuides,
    onCellClick,
    deselectBlockPlacement,
    selectBlockPlacement,
    copyBlockPlacement,
    pasteBlockPlacement,
    moveBlockPlacement,
    removeBlockPlacement,
    addBlockPlacement,
    fillCell,
    clearBoard,
    onZoomIn,
    onZoomOut,
  };
}
