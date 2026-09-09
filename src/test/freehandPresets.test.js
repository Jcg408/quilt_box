import { describe, it, expect } from "vitest";
import {
  createStroke,
  getCanvasCursor,
  getEraserCursorSvg,
  getPenCursor,
} from "../utils/freehandPresets.js";

describe("freehandPresets", () => {
  it("returns a pencil cursor data URL for the pen tool", () => {
    const cursor = getCanvasCursor("pen", 4);

    expect(cursor).toContain("data:image/svg+xml");
    expect(getPenCursor()).toContain("data:image/svg+xml");
    expect(getPenCursor()).toMatch(/%3[cC]svg/i);
  });

  it("returns a circle ring cursor for the eraser tool", () => {
    const cursor = getCanvasCursor("eraser", 8);

    expect(cursor).toContain("data:image/svg+xml");
    expect(getEraserCursorSvg(8)).toContain("circle");
  });

  it("uses the selected eraser width without doubling it", () => {
    const stroke = createStroke({
      tool: "eraser",
      strokeColor: "#111827",
      strokeWidth: 8,
      strokeStyle: { dash: [] },
      point: { x: 10, y: 20 },
    });

    expect(stroke.strokeWidth).toBe(8);
  });

  it("keeps eraser width independent from pen stroke width", () => {
    const eraserStroke = createStroke({
      tool: "eraser",
      strokeColor: "#111827",
      strokeWidth: 12,
      strokeStyle: { dash: [] },
      point: { x: 10, y: 20 },
    });

    const penStroke = createStroke({
      tool: "pen",
      strokeColor: "#1d4ed8",
      strokeWidth: 4,
      strokeStyle: { dash: [] },
      point: { x: 10, y: 20 },
    });

    expect(eraserStroke.strokeWidth).toBe(12);
    expect(penStroke.strokeWidth).toBe(4);
  });
});
