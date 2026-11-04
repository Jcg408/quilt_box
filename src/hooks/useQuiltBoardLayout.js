import { useEffect, useReducer, useState } from "react";
import { useParams } from "react-router-dom";
import { fetchBlockDesigns } from "../api/blockDesignsApi.js";
import { fetchQuiltDesign } from "../api/quiltDesignsApi.js";
import { generateInstanceId, normalizeBlockPlacement } from "../utils/quiltEditorUtils.js";
import {
  saveToHistory as saveHistory,
  undo as historyUndo,
  redo as historyRedo,
  canUndo as canUndoHistory,
  canRedo as canRedoHistory,
} from "../utils/historyManager.js";

const DEFAULT_LAYOUT_MATRIX = {
  cells: [],
  blocks: [],
};

const initialLayoutState = {
  layoutMatrix: DEFAULT_LAYOUT_MATRIX,
  history: [DEFAULT_LAYOUT_MATRIX],
  historyStep: 0,
};

const hasBoardContent = (layoutMatrix) => {
  const hasBlocks = Array.isArray(layoutMatrix.blocks) && layoutMatrix.blocks.length > 0;
  const hasFilledCells =
    Array.isArray(layoutMatrix.cells) &&
    layoutMatrix.cells.some((row) => Array.isArray(row) && row.some((cell) => cell != null));
  return hasBlocks || hasFilledCells;
};

function quiltBoardReducer(state, action) {
  switch (action.type) {
    case "RESET_LAYOUT": {
      return {
        layoutMatrix: action.payload,
        history: [action.payload],
        historyStep: 0,
      };
    }
    case "SET_LAYOUT": {
      const nextLayout =
        typeof action.payload === "function" ? action.payload(state.layoutMatrix) : action.payload;

      if (nextLayout === state.layoutMatrix) {
        return state;
      }

      const { history, step } = saveHistory(state.history, state.historyStep, nextLayout);

      return {
        layoutMatrix: nextLayout,
        history,
        historyStep: step,
      };
    }
    case "UNDO": {
      const previousState = historyUndo(state.history, state.historyStep);
      if (!previousState) {
        return state;
      }

      return {
        ...state,
        layoutMatrix: previousState.shapes,
        historyStep: previousState.step,
      };
    }
    case "REDO": {
      const nextState = historyRedo(state.history, state.historyStep);
      if (!nextState) {
        return state;
      }

      return {
        ...state,
        layoutMatrix: nextState.shapes,
        historyStep: nextState.step,
      };
    }
    default:
      return state;
  }
}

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

export function useQuiltBoardLayout() {
  const { designId } = useParams();

  const [{ layoutMatrix, history, historyStep }, dispatch] = useReducer(
    quiltBoardReducer,
    initialLayoutState,
  );
  const canUndo = canUndoHistory(historyStep);
  const canRedo = canRedoHistory(history, historyStep);
  const canClearBoard = hasBoardContent(layoutMatrix);
  const [rows, setRows] = useState(16);
  const [columns, setColumns] = useState(16);
  const [bindingWidthInches, setBindingWidthInches] = useState(0.0);
  const [blockThumbnails, setBlockThumbnails] = useState({});
  const [blockDesigns, setBlockDesigns] = useState([]);
  const [currentQuiltId, setCurrentQuiltId] = useState(null);
  const [quiltName, setQuiltName] = useState("");
  const [quiltNotes, setQuiltNotes] = useState("");
  const [designAppearance, setDesignAppearance] = useState({});

  useEffect(() => {
    if (!designId) {
      setCurrentQuiltId(null);
      setQuiltName("");
      setQuiltNotes("");
      setDesignAppearance({});
      return;
    }

    const loadQuiltDesign = async () => {
      try {
        const design = await fetchQuiltDesign(designId);

        dispatch({
          type: "RESET_LAYOUT",
          payload: design.layoutMatrix || { cells: [], blocks: [] },
        });
        setCurrentQuiltId(design.id ?? null);
        setRows(design.rows ?? 16);
        setColumns(design.columns ?? 16);
        setBindingWidthInches(design.bindingWidthInches ?? 0.0);
        setQuiltName(design.name || "");
        setQuiltNotes(design.notes || "");
        setDesignAppearance({
          cellSizeInches: design.cellSizeInches ?? 4.0,
          bindingFillType: design.bindingFillType ?? "color",
          bindingFillValue: design.bindingFillValue ?? { color: "#000000" },
          backgroundFillType: design.backgroundFillType ?? "color",
          backgroundFillValue: design.backgroundFillValue ?? { color: "#ffffff" },
        });
      } catch (error) {
        console.error("Failed to load quilt design", error);
      }
    };

    loadQuiltDesign();
  }, [designId]);

  useEffect(() => {
    const loadBlockThumbnails = async () => {
      try {
        const designs = await fetchBlockDesigns();
        setBlockDesigns(designs);

        const thumbnails = designs.reduce((acc, design) => {
          const id = design?.id ?? design?.blockDesignId;
          const url = design?.thumbnail?.url || design?.thumbnailUrl || design?.thumbnailDownloadUrl || null;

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

  const setLayoutMatrix = (updater) => {
    dispatch({ type: "SET_LAYOUT", payload: updater });
  };

  const undo = () => {
    dispatch({ type: "UNDO" });
  };

  const redo = () => {
    dispatch({ type: "REDO" });
  };

  const onUpdateBoardDimension = (field, value) => {
    if (value == null || Number.isNaN(value)) return;

    if (field === "rows") setRows(Math.max(1, Math.floor(value)));
    else if (field === "columns") setColumns(Math.max(1, Math.floor(value)));
    else if (field === "bindingWidthInches") setBindingWidthInches(Math.max(0, value));
  };

  const addBlockPlacement = (block) => {
    const instanceId = block.instanceId ?? generateInstanceId();

    setLayoutMatrix((current) => {
      const blockDesignId = block.blockDesignId ?? block.id ?? block.designId;
      const firstAvailableId = Object.keys(blockThumbnails)[0];
      const placement = normalizeBlockPlacement(block, rows, columns, blockDesigns);
      const normalizedBlock = {
        ...placement,
        blockDesignId:
          blockDesignId && blockDesignId !== "sample-4x4"
            ? blockDesignId
            : firstAvailableId || blockDesignId,
        instanceId,
        type: "block",
        rotation: Number(block.rotation ?? 0),
        flipHorizontal: Boolean(block.flipHorizontal ?? false),
        flipVertical: Boolean(block.flipVertical ?? false),
      };

      return {
        ...current,
        blocks: [...current.blocks, normalizedBlock],
      };
    });

    return instanceId;
  };

  const moveBlockPlacement = (instanceId, row, col) => {
    setLayoutMatrix((current) => {
      const blocks = current.blocks.map((placement) => {
        if (String(placement.instanceId) !== String(instanceId)) return placement;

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

  const updateBlockRotation = (instanceId, rotation) => {
    setLayoutMatrix((current) => ({
      ...current,
      blocks: current.blocks.map((placement) => {
        if(String(placement.instanceId) !==String(instanceId)) {
          return placement;
        }
        const nextRotation = ((Number(rotation) % 360) + 360) % 360;

        return {
          ...placement,
          rotation: nextRotation,
        };
      }),
    }));
  }

  const updateBlockFlipHorizontal = (instanceId) => {
    setLayoutMatrix((current) => ({
      ...current,
      blocks: current.blocks.map((placement) => {
        if (String(placement.instanceId) !== String(instanceId)) {
          return placement;
        }

        return {
          ...placement,
          flipHorizontal: !Boolean(placement.flipHorizontal),
        };
      }),
    }));
  };

  const updateBlockFlipVertical = (instanceId) => {
    setLayoutMatrix((current) => ({
      ...current,
      blocks: current.blocks.map((placement) => {
        if (String(placement.instanceId) !== String(instanceId)) {
          return placement;
        }

        return {
          ...placement,
          flipVertical: !Boolean(placement.flipVertical),
        };
      }),
    }));
  };

  const removeBlockPlacement = (instanceId) => {
    setLayoutMatrix((current) => ({
      ...current,
      blocks: current.blocks.filter(
        (placement) => String(placement.instanceId) !== String(instanceId),
      ),
    }));
  };

  const clearBoard = () => {
    dispatch({ type: "RESET_LAYOUT", payload: { cells: [], blocks: [] } });
  };

  return {
    layoutMatrix,
    setLayoutMatrix,
    rows,
    columns,
    bindingWidthInches,
    blockThumbnails,
    blockDesigns,
    currentQuiltId,
    quiltName,
    quiltNotes,
    designAppearance,
    onUpdateBoardDimension,
    addBlockPlacement,
    moveBlockPlacement,
    updateBlockRotation,
    updateBlockFlipHorizontal,
    updateBlockFlipVertical,
    removeBlockPlacement,
    clearBoard,
    undo,
    redo,
    canUndo,
    canRedo,
    canClearBoard,
  };
}
