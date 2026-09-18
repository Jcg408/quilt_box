import { describe, it, expect, vi, afterEach } from "vitest";
import {
  createShape,
  copyShapes,
  pasteShapes,
  flipShapesHorizontal,
  flipShapesVertical,
  bringToFront,
  sendToBack,
  bringForward,
  sendBackward,
  moveShapes,
} from "../utils/shapeHelpers.js";
import { PASTE_OFFSET, RIGHT_TRIANGLE_PATH_DATA } from "../utils/constants.js";
import { convertShapeToPath } from "../utils/pathHelpers.js";

describe("shapeHelpers", () => {
  const baseShapes = [
    { id: 1, x: 10, y: 20, scaleX: 1, scaleY: 1, type: "square" },
    { id: 2, x: 30, y: 40, scaleX: 1, scaleY: 1, type: "circle" },
    { id: 3, x: 50, y: 60, scaleX: 1, scaleY: 1, type: "rectangle" },
  ];

  afterEach(() => {
    vi.useRealTimers();
  });

  it("creates a right triangle with the expected default path data", () => {
    const shape = createShape("right-triangle");

    expect(shape).toEqual(
      expect.objectContaining({
        type: "right-triangle",
        data: RIGHT_TRIANGLE_PATH_DATA,
        x: 100,
        y: 100,
      }),
    );
  });

  it("creates a diamond with the expected custom path geometry", () => {
    const shape = createShape("diamond");
    const pathData = convertShapeToPath(shape);

    expect(shape).toEqual(
      expect.objectContaining({
        type: "diamond",
        x: 100,
        y: 100,
        width: 100,
        height: 130,
      }),
    );
    expect(pathData).toBe("M 0 -65 L 50 0 L 0 65 L -50 0 Z");
  });

  it("creates an equilateral triangle with the same rendered height as the right triangle", () => {
    const shape = createShape("triangle");

    expect(shape.radius).toBeCloseTo(0.62 * 100);
    expect(shape.sides).toBe(3);
  });

  it("creates shapes with default image fill metadata", () => {
    const shape = createShape("rectangle");

    expect(shape).toEqual(
      expect.objectContaining({
        fillType: "color",
        fill: "transparent",
        fillImageUrl: null,
        fillPatternScale: 1,
        fillPatternRepeat: "no-repeat",
      }),
    );
  });

  it("converts a right triangle to its path data", () => {
    const pathData = convertShapeToPath(createShape("right-triangle"));

    expect(pathData).toBe(RIGHT_TRIANGLE_PATH_DATA);
  });

  it("copies only the selected shapes", () => {
    const copied = copyShapes(baseShapes, [1, 3]);
    expect(copied).toEqual([
      expect.objectContaining({ id: 1, x: 10, y: 20 }),
      expect.objectContaining({ id: 3, x: 50, y: 60 }),
    ]);
  });

  it("pastes copied shapes with offset and new IDs", () => {
    vi.useFakeTimers();
    vi.setSystemTime(1000);

    const copied = [
      { id: 1, x: 10, y: 20, type: "square" },
      { id: 2, x: 30, y: 40, type: "circle" },
    ];
    const { shapes, newIds } = pasteShapes(baseShapes, copied);

    expect(newIds).toEqual([1000, 1001]);
    expect(shapes).toHaveLength(baseShapes.length + 2);
    expect(shapes[3]).toEqual(
      expect.objectContaining({
        id: 1000,
        x: 10 + PASTE_OFFSET,
        y: 20 + PASTE_OFFSET,
      }),
    );
    expect(shapes[4]).toEqual(
      expect.objectContaining({
        id: 1001,
        x: 30 + PASTE_OFFSET,
        y: 40 + PASTE_OFFSET,
      }),
    );
  });

  it("flips selected shapes horizontally by toggling scaleX", () => {
    const flipped = flipShapesHorizontal(baseShapes, [2]);
    expect(flipped.find((shape) => shape.id === 2).scaleX).toBe(-1);
    expect(flipped.find((shape) => shape.id === 1).scaleX).toBe(1);
  });

  it("flips selected shapes vertically by toggling scaleY", () => {
    const flipped = flipShapesVertical(baseShapes, [1, 3]);
    expect(flipped.find((shape) => shape.id === 1).scaleY).toBe(-1);
    expect(flipped.find((shape) => shape.id === 3).scaleY).toBe(-1);
    expect(flipped.find((shape) => shape.id === 2).scaleY).toBe(1);
  });

  it("brings selected shapes to the front in array order", () => {
    const reordered = bringToFront(baseShapes, [2]);
    expect(reordered.map((shape) => shape.id)).toEqual([1, 3, 2]);
  });

  it("sends selected shapes to the back in array order", () => {
    const reordered = sendToBack(baseShapes, [2]);
    expect(reordered.map((shape) => shape.id)).toEqual([2, 1, 3]);
  });

  it("brings selected shape forward one layer", () => {
    const reordered = bringForward(baseShapes, [1]);
    expect(reordered.map((shape) => shape.id)).toEqual([2, 1, 3]);
  });

  it("sends selected shape backward one layer", () => {
    const reordered = sendBackward(baseShapes, [2]);
    expect(reordered.map((shape) => shape.id)).toEqual([2, 1, 3]);
  });

  it("moves selected shapes by the requested delta", () => {
    const moved = moveShapes(baseShapes, [1, 3], 5, -10);
    expect(moved.find((shape) => shape.id === 1)).toEqual(
      expect.objectContaining({ x: 15, y: 10 }),
    );
    expect(moved.find((shape) => shape.id === 3)).toEqual(
      expect.objectContaining({ x: 55, y: 50 }),
    );
    expect(moved.find((shape) => shape.id === 2)).toEqual(
      expect.objectContaining({ x: 30, y: 40 }),
    );
  });
});
