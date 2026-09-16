import { describe, expect, it } from "vitest";
import {
  getAllQuiltBlockInstanceIds,
  moveSelectedQuiltBlockPlacements,
} from "../utils/quiltEditorShortcuts.js";

describe("quiltEditorShortcuts", () => {
  it("returns every block instance id when selecting all quilt placements", () => {
    const blocks = [
      { instanceId: "block-1", row: 0, col: 0 },
      { instanceId: "block-2", row: 0, col: 1 },
      { instanceId: "block-3", row: 1, col: 0 },
    ];

    expect(getAllQuiltBlockInstanceIds(blocks)).toEqual(["block-1", "block-2", "block-3"]);
  });

  it("moves selected block placements by the keyboard delta in grid cells", () => {
    const calls = [];
    const selectedIds = ["block-1", "block-2"];
    const blocks = [
      { instanceId: "block-1", row: 2, col: 3 },
      { instanceId: "block-2", row: 1, col: 2 },
      { instanceId: "block-3", row: 1, col: 5 },
    ];

    moveSelectedQuiltBlockPlacements({
      blocks,
      selectedIds,
      moveBlockPlacement: (instanceId, row, col) => calls.push([instanceId, row, col]),
      dx: -1,
      dy: 1,
    });

    expect(calls).toEqual([
      ["block-1", 3, 2],
      ["block-2", 2, 1],
    ]);
  });
});
