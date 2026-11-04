import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useQuiltBoardLayout } from "../hooks/useQuiltBoardLayout.js";

describe("useQuiltBoardLayout - Flip", () => {
  it("toggles flipHorizontal for a single block", () => {
    const { result } = renderHook(() =>
      useQuiltBoardLayout(5, 5, [], [{ id: "design-1", name: "Test" }]),
    );

    // Add a block
    act(() => {
      result.current.addBlockPlacement({ row: 0, col: 0, blockDesignId: "design-1" });
    });

    let blocks = result.current.layoutMatrix.blocks;
    expect(blocks).toHaveLength(1);
    const blockId = blocks[0].instanceId;

    // Initial state should have flipHorizontal as false
    expect(blocks[0].flipHorizontal).toBe(false);

    // Toggle flipHorizontal
    act(() => {
      result.current.updateBlockFlipHorizontal(blockId);
    });

    blocks = result.current.layoutMatrix.blocks;
    expect(blocks[0].flipHorizontal).toBe(true);

    // Toggle again to verify it toggles back
    act(() => {
      result.current.updateBlockFlipHorizontal(blockId);
    });

    blocks = result.current.layoutMatrix.blocks;
    expect(blocks[0].flipHorizontal).toBe(false);
  });

  it("toggles flipVertical for a single block", () => {
    const { result } = renderHook(() =>
      useQuiltBoardLayout(5, 5, [], [{ id: "design-1", name: "Test" }]),
    );

    act(() => {
      result.current.addBlockPlacement({ row: 0, col: 0, blockDesignId: "design-1" });
    });

    let blocks = result.current.layoutMatrix.blocks;
    const blockId = blocks[0].instanceId;

    // Initial state should have flipVertical as false
    expect(blocks[0].flipVertical).toBe(false);

    // Toggle flipVertical
    act(() => {
      result.current.updateBlockFlipVertical(blockId);
    });

    blocks = result.current.layoutMatrix.blocks;
    expect(blocks[0].flipVertical).toBe(true);

    // Toggle again
    act(() => {
      result.current.updateBlockFlipVertical(blockId);
    });

    blocks = result.current.layoutMatrix.blocks;
    expect(blocks[0].flipVertical).toBe(false);
  });

  it("preserves flipHorizontal when toggling flipVertical", () => {
    const { result } = renderHook(() =>
      useQuiltBoardLayout(5, 5, [], [{ id: "design-1", name: "Test" }]),
    );

    act(() => {
      result.current.addBlockPlacement({ row: 0, col: 0, blockDesignId: "design-1" });
    });

    let blocks = result.current.layoutMatrix.blocks;
    const blockId = blocks[0].instanceId;

    // Set flipHorizontal
    act(() => {
      result.current.updateBlockFlipHorizontal(blockId);
    });

    blocks = result.current.layoutMatrix.blocks;
    expect(blocks[0].flipHorizontal).toBe(true);
    expect(blocks[0].flipVertical).toBe(false);

    // Toggle flipVertical
    act(() => {
      result.current.updateBlockFlipVertical(blockId);
    });

    blocks = result.current.layoutMatrix.blocks;
    expect(blocks[0].flipHorizontal).toBe(true);
    expect(blocks[0].flipVertical).toBe(true);
  });

  it("supports undo/redo for flipHorizontal", () => {
    const { result } = renderHook(() =>
      useQuiltBoardLayout(5, 5, [], [{ id: "design-1", name: "Test" }]),
    );

    act(() => {
      result.current.addBlockPlacement({ row: 0, col: 0, blockDesignId: "design-1" });
    });

    const blockId = result.current.layoutMatrix.blocks[0].instanceId;

    // Toggle flipHorizontal
    act(() => {
      result.current.updateBlockFlipHorizontal(blockId);
    });

    expect(result.current.layoutMatrix.blocks[0].flipHorizontal).toBe(true);
    expect(result.current.canUndo).toBe(true);

    // Undo
    act(() => {
      result.current.undo();
    });

    expect(result.current.layoutMatrix.blocks[0].flipHorizontal).toBe(false);
    expect(result.current.canRedo).toBe(true);

    // Redo
    act(() => {
      result.current.redo();
    });

    expect(result.current.layoutMatrix.blocks[0].flipHorizontal).toBe(true);
  });
});
