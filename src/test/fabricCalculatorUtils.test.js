import {
  calculateBackingRequirements,
  calculateBindingRequirements,
  calculatePieceCountRequirements,
  fromInches,
  toInches,
  UNITS,
} from "../utils/fabricCalculatorUtils.js";

describe("fabricCalculatorUtils", () => {
  it("calculates binding yardage and strips correctly", () => {
    const results = calculateBindingRequirements({
      widthInches: 60,
      lengthInches: 70,
      stripWidthInches: 2.5,
      usableWidthInches: 43,
    });

    expect(results.perimeter).toBe(272);
    expect(results.stripsNeeded).toBe(7);
    expect(results.totalFabricLengthInches).toBe(17.5);
    expect(results.yardsNeeded).toBe(0.5);
  });

  it("calculates backing options for vertical and horizontal layouts", () => {
    const results = calculateBackingRequirements({
      widthInches: 60,
      lengthInches: 70,
      usableWidthInches: 43,
      overageInches: 8,
    });

    expect(results.requiredWidth).toBe(68);
    expect(results.requiredLength).toBe(78);
    expect(results.verticalPanels).toBe(2);
    expect(results.horizontalPanels).toBe(2);
    expect(results.verticalYards).toBe(4.5);
    expect(results.horizontalYards).toBe(4);
  });

  it("calculates piece count including seam allowance", () => {
    const results = calculatePieceCountRequirements({
      piecesNeeded: 120,
      cutWidthInches: 5,
      cutLengthInches: 5,
      seamAllowanceInches: 0.5,
      usableWidthInches: 43,
    });

    expect(results.effectiveCutWidthInches).toBe(5.5);
    expect(results.effectiveCutLengthInches).toBe(5.5);
    expect(results.piecesPerStrip).toBe(7);
    expect(results.stripsToCut).toBe(18);
    expect(results.totalYards).toBe(2.75);
  });

  it("converts units between inches and centimeters", () => {
    expect(toInches(43, UNITS.INCHES)).toBe(43);
    expect(toInches(43, UNITS.CENTIMETERS)).toBeCloseTo(16.9291, 4);
    expect(fromInches(10, UNITS.CENTIMETERS)).toBeCloseTo(25.4);
  });
});
