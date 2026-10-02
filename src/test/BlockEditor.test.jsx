/**
 * BlockEditor Component Tests
 *
 * Focus: Testing application logic and state management, NOT third-party libraries.
 *
 * What we test:
 * - Grid state cycling logic (our code)
 * - Canvas size clamping and validation (our business logic)
 * - Integration: Multiple state changes maintain consistency
 *
 * What we DON'T test:
 * - Konva rendering (third-party library)
 * - React-colorful behavior (third-party library)
 * - Simple UI rendering/prop passing
 * - Implementation details
 */

import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import BlockEditor from "../components/block-editor/BlockEditor";
import FillProperties from "../components/block-editor/shape-properties/FillProperties.jsx";

// Helper to render with router
const renderWithRouter = (component) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

// Mock Konva's canvas operations
HTMLCanvasElement.prototype.getContext = vi.fn(() => ({
  fillRect: vi.fn(),
  clearRect: vi.fn(),
  getImageData: vi.fn(() => ({
    data: new Uint8ClampedArray([255, 0, 0, 255]),
    width: 1,
    height: 1,
  })),
  putImageData: vi.fn(),
  createImageData: vi.fn(() => ({
    data: new Uint8ClampedArray(4),
  })),
  setTransform: vi.fn(),
  drawImage: vi.fn(),
  save: vi.fn(),
  fillText: vi.fn(),
  restore: vi.fn(),
  beginPath: vi.fn(),
  moveTo: vi.fn(),
  lineTo: vi.fn(),
  closePath: vi.fn(),
  stroke: vi.fn(),
  translate: vi.fn(),
  scale: vi.fn(),
  rotate: vi.fn(),
  arc: vi.fn(),
  fill: vi.fn(),
  measureText: vi.fn(() => ({ width: 0 })),
  transform: vi.fn(),
  rect: vi.fn(),
  clip: vi.fn(),
}));

describe("BlockEditor - Grid State Management", () => {
  it("cycles through grid modes: full → dots → off → full", () => {
    renderWithRouter(<BlockEditor />);
    const gridButton = screen.getByText(/Grid:/);

    // Initial state
    expect(gridButton).toHaveTextContent("Grid: All");

    // First click: full → dots
    fireEvent.click(gridButton);
    expect(gridButton).toHaveTextContent("Grid: Dots");

    // Second click: dots → off
    fireEvent.click(gridButton);
    expect(gridButton).toHaveTextContent("Grid: Off");

    // Third click: off → full (cycles back)
    fireEvent.click(gridButton);
    expect(gridButton).toHaveTextContent("Grid: All");
  });
});

describe("BlockEditor - Canvas Size Logic", () => {
  it("updates width when input changes", () => {
    renderWithRouter(<BlockEditor />);
    const widthInput = screen.getByLabelText("Block Width:");

    expect(widthInput.value).toBe("4");

    fireEvent.change(widthInput, { target: { value: "6" } });
    expect(widthInput.value).toBe("6");
  });

  it("updates height when input changes", () => {
    renderWithRouter(<BlockEditor />);
    const heightInput = screen.getByLabelText("Block Height:");

    expect(heightInput.value).toBe("4");

    fireEvent.change(heightInput, { target: { value: "8" } });
    expect(heightInput.value).toBe("8");
  });

  it("clamps width to minimum 2 inches", () => {
    renderWithRouter(<BlockEditor />);
    const widthInput = screen.getByLabelText("Block Width:");

    fireEvent.change(widthInput, { target: { value: "1" } });
    expect(widthInput.value).toBe("2");
  });

  it("clamps width to maximum 24 inches", () => {
    renderWithRouter(<BlockEditor />);
    const widthInput = screen.getByLabelText("Block Width:");

    fireEvent.change(widthInput, { target: { value: "30" } });
    expect(widthInput.value).toBe("24");
  });

  it("clamps height to minimum 2 inches", () => {
    renderWithRouter(<BlockEditor />);
    const heightInput = screen.getByLabelText("Block Height:");

    fireEvent.change(heightInput, { target: { value: "0.5" } });
    expect(heightInput.value).toBe("2");
  });

  it("clamps height to maximum 24 inches", () => {
    renderWithRouter(<BlockEditor />);
    const heightInput = screen.getByLabelText("Block Height:");

    fireEvent.change(heightInput, { target: { value: "50" } });
    expect(heightInput.value).toBe("24");
  });
});

describe("BlockEditor - Integration", () => {
  it("maintains state across multiple user interactions", () => {
    renderWithRouter(<BlockEditor />);

    // Change grid mode
    const gridButton = screen.getByText(/Grid:/);
    fireEvent.click(gridButton);
    expect(gridButton).toHaveTextContent("Grid: Dots");

    // Adjust canvas size
    const widthInput = screen.getByLabelText("Block Width:");
    fireEvent.change(widthInput, { target: { value: "8" } });
    expect(widthInput.value).toBe("8");

    // Grid mode should still be "Dots" after canvas size change
    expect(gridButton).toHaveTextContent("Grid: Dots");

    // Change grid mode again
    fireEvent.click(gridButton);
    expect(gridButton).toHaveTextContent("Grid: Off");

    // Canvas size should still be 8
    expect(widthInput.value).toBe("8");
  });
});

describe("FillProperties - color selection sync", () => {
  it("keeps the shared fill state updated while the user edits a color", () => {
    const handleFillColorChange = vi.fn();
    const handleFillColorTextChange = vi.fn();

    render(
      <FillProperties
        selectedShape={{
          id: "shape-1",
          fillType: "color",
          fill: "#a6b9ca",
          fillImageUrl: null,
          fillPatternOffset: { x: 0, y: 0 },
          fillPatternRepeat: "repeat",
          stroke: "#0c4d70",
        }}
        selectedIds={[]}
        selectedCount={1}
        fillColor="#a6b9ca"
        showFillPicker={false}
        setShowFillPicker={vi.fn()}
        copyStrokeToFill={vi.fn()}
        swatches={[]}
        swatchesLoading={false}
        swatchesError=""
        fillDragMode={false}
        onToggleFillDragMode={vi.fn()}
        onUpdateShape={vi.fn()}
        updateShapesByIds={vi.fn()}
        applyHistoryColor={vi.fn()}
        clearColorHistory={vi.fn()}
        colorHistory={[]}
        fillPickerRef={{ current: null }}
        onFillTypeChange={vi.fn()}
        handleFillColorChange={handleFillColorChange}
        handleFillColorTextChange={handleFillColorTextChange}
      />,
    );

    fireEvent.change(screen.getByPlaceholderText("Enter hex code here"), {
      target: { value: "#123456" },
    });

    expect(handleFillColorTextChange).toHaveBeenCalledTimes(1);
  });
});
