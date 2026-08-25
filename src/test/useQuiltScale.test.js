import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { useQuiltScale } from "../hooks/useQuiltScale.js";

describe("useQuiltScale", () => {
  const originalInnerWidth = window.innerWidth;
  const originalInnerHeight = window.innerHeight;

  beforeEach(() => {
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: 10000,
    });
    Object.defineProperty(window, "innerHeight", {
      configurable: true,
      value: 10000,
    });
  });

  afterEach(() => {
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: originalInnerWidth,
    });
    Object.defineProperty(window, "innerHeight", {
      configurable: true,
      value: originalInnerHeight,
    });
  });

  it("includes binding width in stage dimensions using the inch-to-pixel conversion", () => {
    const baseScale = useQuiltScale({
      rows: 10,
      columns: 10,
      cellSizeInches: 4,
      bindingWidthInches: 0,
    });

    const bindingScale = useQuiltScale({
      rows: 10,
      columns: 10,
      cellSizeInches: 4,
      bindingWidthInches: 2,
    });

    expect(bindingScale.inchesToPixels).toBe(60);
    expect(bindingScale.stageWidth - baseScale.stageWidth).toBeCloseTo(
      2 * 2 * bindingScale.inchesToPixels,
    );
    expect(bindingScale.stageHeight - baseScale.stageHeight).toBeCloseTo(
      2 * 2 * bindingScale.inchesToPixels,
    );
  });
});
