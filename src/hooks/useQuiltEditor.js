import { useEffect, useMemo, useState } from "react";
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
import {
  copyBlockPlacement as copyBlockPlacementHelper,
  pasteBlockPlacement as pasteBlockPlacementHelper,
  copyBlockPlacements as copyBlockPlacementsHelper,
  pasteBlockPlacements as pasteBlockPlacementsHelper,
} from "../utils/copyPasteUtils.js";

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
  const [selectedBlockInstanceIds, setSelectedBlockInstanceIds] = useState([]);
  const [copiedBlockPlacements, setCopiedBlockPlacements] = useState([]);
  const [selectedCell, setSelectedCell] = useState(null);
  const [selectedCellRange, setSelectedCellRange] = useState(null);
  const [pasteTargetCell, setPasteTargetCell] = useState(null);
  const [isPasteTargetMode, setIsPasteTargetMode] = useState(false);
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

  const selectedBlockInstanceId = selectedBlockInstanceIds[0] ?? null;
  const selectedBlockPlacements = useMemo(
    () =>
      layoutMatrix.blocks.filter((placement) =>
        selectedBlockInstanceIds.includes(placement.instanceId),
      ),
    [layoutMatrix.blocks, selectedBlockInstanceIds],
  );
  const copiedBlockPlacement = copiedBlockPlacements[0] ?? null;

  const selectBlockPlacement = (instanceId, additive = false) => {
    if (!instanceId) {
      setSelectedBlockInstanceIds([]);
      return;
    }

    setSelectedBlockInstanceIds((current) => {
      const alreadySelected = current.some(
        (id) => String(id) === String(instanceId),
      );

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
      setCopiedBlockPlacements([
        copyBlockPlacementHelper(selectedPlacements[0]),
      ]);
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
    clearPasteTargetCell();
    setIsPasteTargetMode(false);
    setSelectedBlockInstanceIds(result.instanceIds || [result.instanceId]);
  };

  const beginPasteTargetMode = () => {
    if (!copiedBlockPlacements.length) return;
    setIsPasteTargetMode(true);
  };

  const cancelPasteTargetMode = () => {
    setIsPasteTargetMode(false);
    clearPasteTargetCell();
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

    setSelectedBlockInstanceIds((current) =>
      current.filter((id) => String(id) !== String(instanceId)),
    );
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
    if (isPasteTargetMode) {
      setPasteTargetCell({ row, col });
      return;
    }

    deselectBlockPlacement();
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
    setSelectedBlockInstanceIds([]);
    setCopiedBlockPlacements([]);
    setIsPasteTargetMode(false);
    clearPasteTargetCell();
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

    setSelectedBlockInstanceIds([instanceId]);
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
    selectedBlockInstanceIds,
    selectedBlockPlacements,
    copiedBlockPlacement,
    copiedBlockPlacements,
    pasteTargetCell,
    selectedCell,
    selectedCellRange,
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
    beginPasteTargetMode,
    cancelPasteTargetMode,
    isPasteTargetMode,
    moveBlockPlacement,
    removeBlockPlacement,
    addBlockPlacement,
    fillCell,
    fillSelectedCells,
    selectedCellRange,
    setSelectedCellRange,
    clearBoard,
    onZoomIn,
    onZoomOut,
  };
}
