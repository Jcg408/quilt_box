import { useState } from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, renderHook, act } from "@testing-library/react";
import QuiltPropertiesPanel from "../components/quilt-editor/QuiltPropertiesPanel.jsx";
import { useQuiltBoardSelection } from "../hooks/useQuiltBoardSelection.js";
import { useHoldRotateBlock } from "../hooks/useHoldRotateBlock.js";
import { useRotationInput } from "../hooks/useRotationInput.js";

vi.mock("../hooks/useSwatchImport.js", () => ({
  useSwatchImport: vi.fn(() => ({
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
  bindingFillValue: { color: "#ffffff" },
  backgroundFillType: "color",
  backgroundFillValue: { color: "#f8fafc" },
  cellFillType: "color",
  cellFillValue: { color: "#ffffff" },
  blockDesigns: [{ id: "design-1", name: "Test Block" }],
  selectedBlockId: "design-1",
  selectedBlockInstanceId: "block-1",
  selectedBlockInstanceIds: ["block-1"],
  selectedBlockPlacement: { row: 0, col: 0 },
  copiedBlockPlacement: null,
  copiedBlockPlacements: [{ blockDesignId: "design-1", row: 0, col: 0 }],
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

  it("renders the binding color control when the serialized fill type is provided in title case", () => {
    render(<QuiltPropertiesPanel {...defaultProps} bindingFillType="Color" />);

    expect(screen.getByLabelText(/Binding color/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/Binding fabric/i)).not.toBeInTheDocument();
  });

  it("normalizes a stringified saved binding color before rendering the color picker", () => {
    render(
      <QuiltPropertiesPanel
        {...defaultProps}
        bindingFillType="color"
        bindingFillValue='{"color":"#123456"}'
      />,
    );

    const colorInput = screen.getByLabelText(/Binding color/i);
    expect(colorInput).toHaveValue("#123456");
  });

  it("clears selection state when the board has no blocks left", () => {
    const setLayoutMatrix = vi.fn();

    const { result, rerender } = renderHook(
      ({ layoutMatrix }) =>
        useQuiltBoardSelection(
          layoutMatrix,
          5,
          5,
          [{ id: "design-1", name: "Test Block" }],
          setLayoutMatrix,
        ),
      {
        initialProps: {
          layoutMatrix: {
            blocks: [{ instanceId: "block-1", row: 0, col: 0, blockDesignId: "design-1" }],
            cells: [],
          },
        },
      },
    );

    act(() => {
      result.current.selectBlockPlacement("block-1");
    });

    expect(result.current.selectedBlockInstanceIds).toEqual(["block-1"]);

    rerender({
      layoutMatrix: {
        blocks: [],
        cells: [],
      },
    });

    expect(result.current.selectedBlockInstanceIds).toEqual([]);
    expect(result.current.copiedBlockPlacements).toEqual([]);
    expect(result.current.pasteTargetCell).toBeNull();
    expect(result.current.isPasteTargetMode).toBe(false);
  });

  it("snaps rotation input to 5 degree increments when snap is enabled", () => {
    const onRotateBlock = vi.fn();
    const selectedBlockPlacement = { instanceId: "block-1", rotation: 0, row: 1, col: 1 };

    const { result } = renderHook(() =>
      useRotationInput({
        selectedBlockPlacement,
        onRotateBlock,
        snapToGrid: true,
        snapStep: 5,
      }),
    );

    act(() => {
      result.current.onChange({ target: { value: "33" } });
    });

    expect(onRotateBlock).toHaveBeenCalledWith("block-1", 35);
    expect(result.current.value).toBe("35");
  });

  it("shows the snap mode indicator in the panel and rotates in fixed increments while held", () => {
    vi.useFakeTimers();

    try {
      const onRotateBlock = vi.fn();

      const TestRotateHarness = () => {
        const [rotation, setRotation] = useState(0);
        const selectedBlockPlacement = { instanceId: "block-1", rotation, row: 1, col: 1 };

        const { bindRotateHoldHandlers } = useHoldRotateBlock(
          selectedBlockPlacement,
          (id, next) => {
            setRotation(next);
            onRotateBlock(id, next);
          },
          {
            snapToGrid: true,
            snapStep: 5,
          },
        );

        return (
          <button type="button" {...bindRotateHoldHandlers("clockwise")}>
            Hold Rotate
          </button>
        );
      };

      render(
        <>
          <QuiltPropertiesPanel
            {...defaultProps}
            selectedBlockPlacement={{ instanceId: "block-1", rotation: 0, row: 1, col: 1 }}
            selectedBlockInstanceId="block-1"
            selectedBlockInstanceIds={["block-1"]}
            selectedBlockName="Test Block"
            onRotateBlock={onRotateBlock}
            snapToGrid={true}
            onSnapToggle={vi.fn()}
          />
          <TestRotateHarness />
        </>,
      );

      expect(screen.getByRole("button", { name: /Snap: On/i })).toBeInTheDocument();
      expect(screen.getByText(/Rotation is snapped to 5° increments\./i)).toBeInTheDocument();

      fireEvent.mouseDown(screen.getByRole("button", { name: /Hold Rotate/i }), {
        preventDefault: vi.fn(),
        stopPropagation: vi.fn(),
      });

      expect(onRotateBlock).toHaveBeenCalledWith("block-1", 5);

      act(() => {
        vi.advanceTimersByTime(120);
      });

      const values = onRotateBlock.mock.calls.map(([, value]) => value);
      expect(values.some((value) => value % 5 === 0)).toBe(true);
      expect(values[0]).toBe(5);
    } finally {
      vi.useRealTimers();
    }
  });
});
