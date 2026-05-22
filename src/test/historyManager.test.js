import { describe, it, expect } from "vitest";
import {
  saveToHistory,
  undo,
  redo,
  canUndo,
  canRedo,
} from "../utils/historyManager.js";

describe("historyManager", () => {
  it("saves a new state and advances the history step", () => {
    const initialHistory = [[]];
    const result = saveToHistory(initialHistory, 0, [{ id: 1 }]);

    expect(result.history).toHaveLength(2);
    expect(result.history[1]).toEqual([{ id: 1 }]);
    expect(result.step).toBe(1);
  });

  it("truncates future history when saving after undo", () => {
    const history = [[], [{ id: 1 }], [{ id: 2 }]];
    const result = saveToHistory(history, 1, [{ id: 3 }]);

    expect(result.history).toHaveLength(3);
    expect(result.history[2]).toEqual([{ id: 3 }]);
    expect(result.step).toBe(2);
  });

  it("undos to the previous state when possible", () => {
    const history = [[], [{ id: 1 }], [{ id: 2 }]];
    const result = undo(history, 2);

    expect(result).toEqual({ shapes: [{ id: 1 }], step: 1 });
  });

  it("returns null when undo is not available", () => {
    expect(undo([[]], 0)).toBeNull();
  });

  it("redos to the next state when possible", () => {
    const history = [[], [{ id: 1 }], [{ id: 2 }]];
    const result = redo(history, 1);

    expect(result).toEqual({ shapes: [{ id: 2 }], step: 2 });
  });

  it("returns null when redo is not available", () => {
    expect(redo([[]], 0)).toBeNull();
  });

  it("detects when undo is available", () => {
    expect(canUndo(0)).toBe(false);
    expect(canUndo(1)).toBe(true);
  });

  it("detects when redo is available", () => {
    const history = [[], [{ id: 1 }]];
    expect(canRedo(history, 0)).toBe(true);
    expect(canRedo(history, 1)).toBe(false);
  });
});
