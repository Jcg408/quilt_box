import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { fetchBlockDesigns } from "../api/blockDesignsApi.js";
import { fetchQuiltDesign } from "../api/quiltDesignsApi.js"
import { generateInstanceId, normalizeBlockPlacement } from "../utils/quiltEditorUtils.js";

const DEFAULT_LAYOUT_MATRIX = {
  cells: [],
  blocks: [],
};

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

  const [layoutMatrix, setLayoutMatrix] = useState(DEFAULT_LAYOUT_MATRIX);
  const [rows, setRows] = useState(16);
  const [columns, setColumns] = useState(16);
  const [bindingWidthInches, setBindingWidthInches] = useState(0.0);
  const [blockThumbnails, setBlockThumbnails] = useState({});
  const [blockDesigns, setBlockDesigns] = useState([]);


  useEffect(() => {

    const loadQuiltDesign = async () => {
      try {
        const design = await fetchQuiltDesign(designId);

        setLayoutMatrix(design.layout_matrix || { cells: [], blocks: [] });
        setRows(design.rows ?? 16);
        setColumns(design.columns ?? 16);
        setBindingWidthInches(design.binding_width_inches ?? 0.0);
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
    else if (field === "columns") setColumns(Math.max(1, Math.floor(value)));
    else if (field === "bindingWidthInches") setBindingWidthInches(Math.max(0, value));
  };

  const addBlockPlacement = (block) => {
    const instanceId = block.instanceId ?? generateInstanceId();

    setLayoutMatrix((current) => {
      const blockDesignId = block.block_design_id ?? block.id ?? block.design_id;
      const firstAvailableId = Object.keys(blockThumbnails)[0];
      const placement = normalizeBlockPlacement(block, rows, columns, blockDesigns);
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

  const removeBlockPlacement = (instanceId) => {
    setLayoutMatrix((current) => ({
      ...current,
      blocks: current.blocks.filter(
        (placement) => String(placement.instanceId) !== String(instanceId),
      ),
    }));
  };

  const clearBoard = () => {
    setLayoutMatrix({ cells: [], blocks: [] });
  };

  return {
    layoutMatrix,
    setLayoutMatrix,
    rows,
    columns,
    bindingWidthInches,
    blockThumbnails,
    blockDesigns,
    onUpdateBoardDimension,
    addBlockPlacement,
    moveBlockPlacement,
    removeBlockPlacement,
    clearBoard,
  };
}
