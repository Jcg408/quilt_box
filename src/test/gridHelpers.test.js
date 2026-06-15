import { describe, it, expect } from "vitest";
import {
  cycleGridMode,
  snapPointToGrid,
  snapToGridValue,
  GRID_SNAP_STEP,
} from "../utils/gridHelpers.js";

describe("gridHelpers", () => {
  it("cycles grid modes in order", () => {
    expect(cycleGridMode("full")).toBe("dots");
    expect(cycleGridMode("dots")).toBe("off");
    expect(cycleGridMode("off")).toBe("full");
  });

  it("snaps values to quarter-inch increments", () => {
    expect(GRID_SNAP_STEP).toBe(25);
    expect(snapToGridValue(12)).toBe(0);
    expect(snapToGridValue(37)).toBe(25);
    expect(snapToGridValue(63)).toBe(75);
  });

  it("snaps points to the grid", () => {
    expect(snapPointToGrid({ x: 38, y: 87 })).toEqual({ x: 50, y: 75 });
  });
});
