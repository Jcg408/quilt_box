import { describe, it, expect } from "vitest";
import {
  copyBlockPlacement,
  pasteBlockPlacement,
} from "../utils/copyPasteUtils.js";

describe("copyPasteUtils", () => {
  const layoutMatrix = {
    cells: [],
    blocks: [
      {
        instanceId: "block-1",
        block_design_id: "design-1",
        row: 2,
        col: 3,
        width: 4,
        height: 4,
      },
    ],
  };

  const blockDesigns = [
    {
      id: "design-1",
      width: 4,
      height: 4,
      settings: JSON.stringify({}),
    },
  ];

  it("copies a block placement without instanceId", () => {
    const copy = copyBlockPlacement(layoutMatrix.blocks[0]);

    expect(copy).toEqual(
      expect.objectContaining({
        block_design_id: "design-1",
        row: 2,
        col: 3,
      }),
    );
    expect(copy.instanceId).toBeUndefined();
  });

  it("pastes a copied block placement with the default quilt offset", () => {
    const copy = copyBlockPlacement(layoutMatrix.blocks[0]);
    const result = pasteBlockPlacement(
      layoutMatrix,
      copy,
      10,
      10,
      blockDesigns,
    );

    expect(result).not.toBeNull();
    expect(result.layoutMatrix.blocks).toHaveLength(2);
    const pasted = result.layoutMatrix.blocks[1];
    expect(pasted).toEqual(
      expect.objectContaining({
        block_design_id: "design-1",
        row: 2,
        col: 6,
      }),
    );
    expect(pasted.width).toBe(4);
    expect(pasted.height).toBe(4);
    expect(pasted.instanceId).toBeTruthy();
  });

  it("pastes a copied block placement to explicit coordinates", () => {
    const copy = copyBlockPlacement(layoutMatrix.blocks[0]);
    const result = pasteBlockPlacement(
      layoutMatrix,
      copy,
      10,
      10,
      blockDesigns,
      5,
      6,
    );

    expect(result).not.toBeNull();
    expect(result.layoutMatrix.blocks).toHaveLength(2);
    const pasted = result.layoutMatrix.blocks[1];
    expect(pasted).toEqual(
      expect.objectContaining({
        row: 5,
        col: 6,
      }),
    );
  });

  it("derives paste offset from block design size when width/height are missing", () => {
    const copy = copyBlockPlacement({
      ...layoutMatrix.blocks[0],
      width: undefined,
      height: undefined,
    });
    const result = pasteBlockPlacement(
      layoutMatrix,
      copy,
      10,
      10,
      blockDesigns,
    );

    expect(result).not.toBeNull();
    const pasted = result.layoutMatrix.blocks[1];
    expect(pasted.row).toBe(2);
    expect(pasted.col).toBe(6);
  });

  it("clamps paste coordinates to the quilt bounds", () => {
    const copy = copyBlockPlacement(layoutMatrix.blocks[0]);
    const result = pasteBlockPlacement(
      layoutMatrix,
      copy,
      5,
      5,
      blockDesigns,
      100,
      100,
    );

    expect(result).not.toBeNull();
    const pasted = result.layoutMatrix.blocks[1];
    expect(pasted.row).toBeLessThanOrEqual(4);
    expect(pasted.col).toBeLessThanOrEqual(4);
  });
});
