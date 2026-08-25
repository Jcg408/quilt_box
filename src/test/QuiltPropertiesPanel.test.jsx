import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import QuiltPropertiesPanel from "../components/quilt-editor/QuiltPropertiesPanel.jsx";

vi.mock("../hooks/useImportImages.js", () => ({
  useImportImages: vi.fn(() => ({
    swatches: [],
    loading: false,
    error: null,
  })),
}));

const defaultProps = {
  rows: 5,
  columns: 5,
  bindingWidthInches: 1,
  bindingFillType: "color",
  bindingFillValue: "#fff",
  backgroundFillType: "color",
  backgroundFillValue: "#f8fafc",
  cellFillType: "color",
  cellFillValue: "#fff",
  blockDesigns: [{ id: "design-1", name: "Test Block" }],
  selectedBlockId: "design-1",
  selectedBlockInstanceId: "block-1",
  selectedBlockInstanceIds: ["block-1"],
  selectedBlockPlacement: { row: 0, col: 0 },
  copiedBlockPlacement: null,
  copiedBlockPlacements: [{ block_design_id: "design-1", row: 0, col: 0 }],
  pasteTargetCell: null,
  isPasteTargetMode: true,
  selectedBlockName: "Test Block",
  placementRow: 1,
  placementCol: 1,
  onSelectBlock: vi.fn(),
  onPlacementRowChange: vi.fn(),
  onPlacementColChange: vi.fn(),
  onAddBlockPlacement: vi.fn(),
  onRemoveBlockPlacement: vi.fn(),
  onCopyBlockPlacement: vi.fn(),
  onPasteBlockPlacement: vi.fn(),
  onUpdateBoardDimension: vi.fn(),
  onUpdateBoardAppearance: vi.fn(),
  onApplyRecentColor: vi.fn(),
};

describe("QuiltPropertiesPanel - paste target workflow", () => {
  it("disables Paste when a paste target has not been selected", () => {
    render(<QuiltPropertiesPanel {...defaultProps} />);

    const pasteButton = screen.getByRole("button", { name: /Paste/i });
    expect(pasteButton).toBeDisabled();
    expect(
      screen.getByText(/Paste target not selected\. Click a board cell, then press Paste\./i),
    ).toBeInTheDocument();
  });

  it("enables Paste when a paste target cell is selected", () => {
    render(<QuiltPropertiesPanel {...defaultProps} pasteTargetCell={{ row: 1, col: 2 }} />);

    const pasteButton = screen.getByRole("button", { name: /Paste/i });
    expect(pasteButton).not.toBeDisabled();
    expect(
      screen.getByText(/Target selected at row 2, column 3\. Press Paste to place\./i),
    ).toBeInTheDocument();
  });

  it("calls onUpdateBoardDimension for binding width changes", () => {
    const onUpdateBoardDimension = vi.fn();

    render(
      <QuiltPropertiesPanel {...defaultProps} onUpdateBoardDimension={onUpdateBoardDimension} />,
    );

    const input = screen.getByLabelText(/Binding width \(inches\)/i);
    fireEvent.change(input, { target: { value: "2.5" } });

    expect(onUpdateBoardDimension).toHaveBeenCalledWith("bindingWidthInches", 2.5);
  });
});
