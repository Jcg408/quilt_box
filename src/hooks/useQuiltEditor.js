import { useEffect, useState } from "react";
import { fetchBlockDesigns } from "../api/blockDesignsApi.js";
import {
  createQuiltDesign,
  updateQuiltDesign,
} from "../api/quiltDesignsApi.js";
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
  const [bindingFillType, setBindingFillType] = useState("color");
  const [bindingFillValue, setBindingFillValue] = useState({
    color: "#000000",
  });
  const [backgroundFillType, setBackgroundFillType] = useState("color");
  const [backgroundFillValue, setBackgroundFillValue] = useState({
    color: "#ffffff",
  });
  const [cellFillType, setCellFillType] = useState("color");
  const [cellFillValue, setCellFillValue] = useState({
    color: "#f4f4f4",
  });
  const [gridMode, setGridMode] = useState("full");
  const [showCenterGuides, setShowCenterGuides] = useState(false);
  const [blockThumbnails, setBlockThumbnails] = useState({});
  const [blockDesigns, setBlockDesigns] = useState([]);
  const [selectedBlockInstanceId, setSelectedBlockInstanceId] = useState(null);
  const [copiedBlockPlacement, setCopiedBlockPlacement] = useState(null);
  const [selectedCell, setSelectedCell] = useState(null);
  const [currentQuiltId, setCurrentQuiltId] = useState(null);
  const [currentQuiltName, setCurrentQuiltName] = useState(
    "Untitled Quilt Design",
  );
  const [currentQuiltNotes, setCurrentQuiltNotes] = useState("");
  const [designFormValues, setDesignFormValues] = useState({
    name: "",
    notes: "",
  });
  const [isDesignFormOpen, setIsDesignFormOpen] = useState(false);
  const [isSavingDesign, setIsSavingDesign] = useState(false);
  const [designSaveMessage, setDesignSaveMessage] = useState(null);
  const [designSubmitErrors, setDesignSubmitErrors] = useState({});

  const DEFAULT_BLOCK_DESIGNS = [
    {
      id: "sample-4x4",
      name: "Sample 4x4 Block",
      width: 4,
      height: 4,
      settings: JSON.stringify({}),
    },
    {
      id: "sample-2x2",
      name: "Sample 2x2 Block",
      width: 2,
      height: 2,
      settings: JSON.stringify({}),
    },
  ];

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
        setBlockDesigns(DEFAULT_BLOCK_DESIGNS);
        setBlockThumbnails({});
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

  const onUpdateBoardAppearance = (field, value) => {
    if (field === "bindingFillType") {
      setBindingFillType(value);
      if (value === "color") {
        setBindingFillValue((current) => ({
          color: current.color || "#000000",
        }));
      }
    }

    if (field === "bindingFillValue") {
      setBindingFillValue(value);
    }

    if (field === "backgroundFillType") {
      setBackgroundFillType(value);
      if (value === "color") {
        setBackgroundFillValue((current) => ({
          color: current.color || "#ffffff",
        }));
      }
    }

    if (field === "backgroundFillValue") {
      setBackgroundFillValue(value);
    }

    if (field === "cellFillType") {
      setCellFillType(value);
      if (value === "color") {
        setCellFillValue((current) => ({
          color: current.color || "#f4f4f4",
        }));
      }
    }

    if (field === "cellFillValue") {
      setCellFillValue(value);
    }
  };

  const validateDesignValues = (values) => {
    const errors = {};
    const name = values.name?.trim() || "";
    const notes = values.notes || "";

    if (!name) {
      errors.name = "Design name is required.";
    } else if (name.length < 3) {
      errors.name = "Name must be at least 3 characters.";
    } else if (name.length > 60) {
      errors.name = "Name cannot exceed 60 characters.";
    }

    if (notes.length > 255) {
      errors.notes = "Notes cannot exceed 255 characters.";
    }

    return errors;
  };

  const buildQuiltPayload = ({ name, notes }) => ({
    name,
    notes,
    rows,
    columns,
    cell_size_inches: cellSizeInches,
    binding_width_inches: bindingWidthInches,
    binding_fill_type: bindingFillType,
    binding_fill_value: bindingFillValue,
    background_fill_type: backgroundFillType,
    background_fill_value: backgroundFillValue,
    layout_matrix: layoutMatrix,
  });

  const saveQuiltDesign = async (formValues) => {
    const errors = validateDesignValues(formValues);

    if (Object.keys(errors).length > 0) {
      setDesignSubmitErrors(errors);
      const message = errors.name || errors.notes;
      setDesignSaveMessage(`Save failed: ${message}`);
      throw new Error(message);
    }

    setDesignSubmitErrors({});
    setIsSavingDesign(true);
    setDesignSaveMessage(null);

    try {
      const payload = buildQuiltPayload({
        name: formValues.name.trim(),
        notes: formValues.notes,
      });

      const savedDesign = currentQuiltId
        ? await updateQuiltDesign(currentQuiltId, payload)
        : await createQuiltDesign(payload);

      setCurrentQuiltId(savedDesign.id);
      setCurrentQuiltName(savedDesign.name || formValues.name.trim());
      setCurrentQuiltNotes(savedDesign.notes || formValues.notes || "");
      setDesignSaveMessage(null);
      return savedDesign;
    } catch (error) {
      const errorMessage =
        error.errors?.name ||
        (error.errors && typeof error.errors === "object"
          ? Object.values(error.errors).flat().join(" ")
          : error.message) ||
        "Unable to save right now. Please try again.";
      setDesignSaveMessage(`Save failed: ${errorMessage}`);
      if (error.errors && typeof error.errors === "object") {
        setDesignSubmitErrors(error.errors);
      } else {
        setDesignSubmitErrors({ base: errorMessage });
      }
      throw error;
    } finally {
      setIsSavingDesign(false);
    }
  };

  const openDesignForm = () => {
    setDesignFormValues({
      name:
        currentQuiltName && currentQuiltName !== "Untitled Quilt Design"
          ? currentQuiltName
          : "",
      notes: currentQuiltNotes || "",
    });
    setDesignSaveMessage(null);
    setDesignSubmitErrors({});
    setIsDesignFormOpen(true);
  };

  const closeDesignForm = () => {
    setIsDesignFormOpen(false);
  };

  const clientValidationErrors = validateDesignValues(designFormValues);
  const designValidationErrors = {
    ...clientValidationErrors,
    ...designSubmitErrors,
  };
  const isDesignFormValid = Object.keys(clientValidationErrors).length === 0;

  const handleDesignFormValuesChange = (nextValues) => {
    setDesignFormValues(nextValues);
    if (Object.keys(designSubmitErrors).length > 0) {
      setDesignSubmitErrors({});
    }
  };

  const saveMessage = designSaveMessage;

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

  const isCellCoveredByBlock = (row, col, blocks) => {
    return blocks.some((block) => {
      const startRow = block.row;
      const startCol = block.col;
      const endRow = startRow + block.height;
      const endCol = startCol + block.width;
      return row >= startRow && row < endRow && col >= startCol && col < endCol;
    });
  };

  const onCellClick = (row, col) => {
    deselectBlockPlacement();
    setSelectedCell({ row, col });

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

  const applyRecentColor = (color, target) => {
    if (target === "background") {
      setBackgroundFillType("color");
      setBackgroundFillValue({ color });
      return;
    }

    setCellFillType("color");
    setCellFillValue({ color });

    if (selectedCell) {
      setCellFillAt(selectedCell.row, selectedCell.col, "color", { color });
    }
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
        type: "block",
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
    setBackgroundFillType("color");
    setBackgroundFillValue({ color: "#ffffff" });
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
    selectedCell,
    cellFillType,
    cellFillValue,
    currentQuiltId,
    currentQuiltName,
    currentQuiltNotes,
    designFormValues,
    setDesignFormValues,
    isDesignFormOpen,
    openDesignForm,
    closeDesignForm,
    isDesignFormValid,
    validationErrors: designValidationErrors,
    isSavingDesign,
    saveMessage: designSaveMessage,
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
    moveBlockPlacement,
    removeBlockPlacement,
    addBlockPlacement,
    fillCell,
    clearBoard,
    onZoomIn,
    onZoomOut,
  };
}
