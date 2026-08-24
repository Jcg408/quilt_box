import { clamp } from "./quiltEditorUtils.js";

export const validateDesignValues = (values) => {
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

export const buildQuiltPayload = ({
  name,
  notes,
  rows,
  columns,
  cellSizeInches,
  bindingWidthInches,
  bindingFillType,
  bindingFillValue,
  backgroundFillType,
  backgroundFillValue,
  layoutMatrix,
}) => ({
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

export const isCellCoveredByBlock = (row, col, blocks) =>
  blocks.some((block) => {
    const startRow = block.row;
    const startCol = block.col;
    const endRow = startRow + block.height;
    const endCol = startCol + block.width;
    return row >= startRow && row < endRow && col >= startCol && col < endCol;
  });
