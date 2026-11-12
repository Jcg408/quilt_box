import { describe, it, expect } from "vitest";
import { getFabricPatternProps, getQuiltCanvasZoom } from "../utils/fabricPatternUtils.js";

const createMockImage = () => ({ src: "https://example.com/fabric.png" });

describe("fabricPatternUtils", () => {
  it("calculates the final pattern scale from neutral scale and canvas zoom", () => {
    const props = getFabricPatternProps({
      image: createMockImage(),
      fillPatternScale: 1.5,
      fillPatternOffset: { x: 2, y: 3 },
      fillPatternRepeat: "repeat",
      fillPatternRotation: 0,
      canvasZoom: 0.25,
    });

    expect(props.fillPatternScale).toEqual({ x: 0.375, y: 0.375 });
    expect(props.fillPatternRepeat).toBe("repeat");
  });

  it("applies independent fill pattern rotation without negation", () => {
    const props = getFabricPatternProps({
      image: createMockImage(),
      fillPatternScale: 1,
      fillPatternOffset: { x: 0, y: 0 },
      fillPatternRotation: 45,
      canvasZoom: 1,
    });

    expect(props.fillPatternRotation).toBe(45);
  });

  it("returns offset directly without special handling for zero scale", () => {
    const props = getFabricPatternProps({
      image: createMockImage(),
      fillPatternScale: 0,
      fillPatternOffset: { x: 1, y: 2 },
      fillPatternRotation: 0,
      canvasZoom: 1,
    });

    expect(props.fillPatternOffset).toEqual({ x: 1, y: 2 });
  });

  it("flips fabric horizontally by negating scale x", () => {
    const props = getFabricPatternProps({
      image: createMockImage(),
      fillPatternScale: { x: 2, y: 3 },
      fillPatternFlipX: true,
      canvasZoom: 1,
    });

    expect(props.fillPatternScale).toEqual({ x: -2, y: 3 });
  });

  it("flips fabric vertically by negating scale y", () => {
    const props = getFabricPatternProps({
      image: createMockImage(),
      fillPatternScale: { x: 2, y: 3 },
      fillPatternFlipY: true,
      canvasZoom: 1,
    });

    expect(props.fillPatternScale).toEqual({ x: 2, y: -3 });
  });

  it("flips fabric both horizontally and vertically", () => {
    const props = getFabricPatternProps({
      image: createMockImage(),
      fillPatternScale: { x: 2, y: 3 },
      fillPatternFlipX: true,
      fillPatternFlipY: true,
      canvasZoom: 1,
    });

    expect(props.fillPatternScale).toEqual({ x: -2, y: -3 });
  });
});

describe("getQuiltCanvasZoom", () => {
  it("derives canvas zoom from inches to pixels and constant inches-per-inch", () => {
    expect(getQuiltCanvasZoom(50)).toBe(0.5);
  });
});
