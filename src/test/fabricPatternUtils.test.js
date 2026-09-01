import { describe, it, expect } from "vitest";
import { getFabricPatternProps, getQuiltCanvasZoom } from "../utils/fabricPatternUtils.js";

const createMockImage = () => ({ src: "https://example.com/fabric.png" });

describe("fabricPatternUtils", () => {
  it("calculates the final pattern scale from neutral scale and canvas zoom", () => {
    const props = getFabricPatternProps({
      image: createMockImage(),
      shapeType: "rectangle",
      x: 0,
      y: 0,
      fillPatternScale: 1.5,
      fillPatternOffset: { x: 2, y: 3 },
      fillPatternRepeat: "repeat",
      rotation: 0,
      canvasZoom: 0.25,
    });

    expect(props.fillPatternScale).toEqual({ x: 0.375, y: 0.375 });
    expect(props.fillPatternRepeat).toBe("repeat");
  });

  it("cancels shape rotation so the fill stays world-vertical", () => {
    const props = getFabricPatternProps({
      image: createMockImage(),
      shapeType: "rectangle",
      x: 0,
      y: 0,
      fillPatternScale: 1,
      fillPatternOffset: { x: 0, y: 0 },
      rotation: 45,
      canvasZoom: 1,
    });

    expect(props.fillPatternRotation).toBe(-45);
  });

  it("returns a safe offset when final scale is zero", () => {
    const props = getFabricPatternProps({
      image: createMockImage(),
      shapeType: "rectangle",
      x: 10,
      y: 10,
      fillPatternScale: 0,
      fillPatternOffset: { x: 1, y: 2 },
      rotation: 0,
      canvasZoom: 1,
    });

    expect(props.fillPatternOffset).toEqual({ x: 1, y: 2 });
  });
});

describe("getQuiltCanvasZoom", () => {
  it("derives canvas zoom from inches to pixels and constant inches-per-inch", () => {
    expect(getQuiltCanvasZoom(50)).toBe(0.5);
  });
});
