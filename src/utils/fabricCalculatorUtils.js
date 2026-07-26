export const UNITS = {
  INCHES: "inches",
  CENTIMETERS: "centimeters",
};

export const CM_PER_INCH = 2.54;

export function parseCalculatorNumber(value) {
  const parsed = parseFloat(String(value).trim());
  return Number.isFinite(parsed) ? parsed : 0;
}

export function toInches(value, unit) {
  if (unit === UNITS.CENTIMETERS) {
    return value / CM_PER_INCH;
  }

  return value;
}

export function fromInches(value, unit) {
  if (unit === UNITS.CENTIMETERS) {
    return value * CM_PER_INCH;
  }

  return value;
}

export function roundUpToQuarterYard(yards) {
  return Math.ceil(yards * 4) / 4;
}

export function calculateBindingRequirements({
  widthInches,
  lengthInches,
  stripWidthInches,
  usableWidthInches,
}) {
  if (
    widthInches <= 0 ||
    lengthInches <= 0 ||
    stripWidthInches <= 0 ||
    usableWidthInches <= 0
  ) {
    return {
      perimeter: 0,
      stripsNeeded: 0,
      totalFabricLengthInches: 0,
      yardsNeeded: 0,
    };
  }

  const perimeter = widthInches * 2 + lengthInches * 2 + 12;
  const stripsNeeded = Math.ceil(perimeter / usableWidthInches);
  const totalFabricLengthInches = stripsNeeded * stripWidthInches;
  const exactYards = totalFabricLengthInches / 36;
  const yardsNeeded = roundUpToQuarterYard(exactYards);

  return {
    perimeter,
    stripsNeeded,
    totalFabricLengthInches,
    yardsNeeded,
  };
}

export function calculateBackingRequirements({
  widthInches,
  lengthInches,
  usableWidthInches,
  overageInches,
}) {
  if (
    widthInches <= 0 ||
    lengthInches <= 0 ||
    usableWidthInches <= 0 ||
    overageInches < 0
  ) {
    return {
      verticalYards: 0,
      horizontalYards: 0,
      verticalPanels: 0,
      horizontalPanels: 0,
      requiredWidth: 0,
      requiredLength: 0,
    };
  }

  const requiredWidth = widthInches + overageInches;
  const requiredLength = lengthInches + overageInches;

  const verticalPanels = Math.ceil(requiredWidth / usableWidthInches);
  const verticalInches = verticalPanels * requiredLength;
  const verticalYards = roundUpToQuarterYard(verticalInches / 36);

  const horizontalPanels = Math.ceil(requiredLength / usableWidthInches);
  const horizontalInches = horizontalPanels * requiredWidth;
  const horizontalYards = roundUpToQuarterYard(horizontalInches / 36);

  return {
    verticalYards,
    horizontalYards,
    verticalPanels,
    horizontalPanels,
    requiredWidth,
    requiredLength,
  };
}

export function calculatePieceCountRequirements({
  piecesNeeded,
  cutWidthInches,
  cutLengthInches,
  seamAllowanceInches,
  usableWidthInches,
}) {
  if (
    piecesNeeded <= 0 ||
    cutWidthInches <= 0 ||
    cutLengthInches <= 0 ||
    usableWidthInches <= 0 ||
    seamAllowanceInches < 0
  ) {
    return {
      piecesPerStrip: 0,
      stripsToCut: 0,
      totalYards: 0,
      effectiveCutWidthInches: 0,
      effectiveCutLengthInches: 0,
      totalFabricLengthInches: 0,
    };
  }

  const effectiveCutWidthInches = cutWidthInches + seamAllowanceInches;
  const effectiveCutLengthInches = cutLengthInches + seamAllowanceInches;
  const piecesPerStrip = Math.max(
    0,
    Math.floor(usableWidthInches / effectiveCutWidthInches),
  );

  if (piecesPerStrip === 0) {
    return {
      piecesPerStrip: 0,
      stripsToCut: 0,
      totalYards: 0,
      effectiveCutWidthInches,
      effectiveCutLengthInches,
      totalFabricLengthInches: 0,
    };
  }

  const stripsToCut = Math.ceil(piecesNeeded / piecesPerStrip);
  const totalFabricLengthInches = stripsToCut * effectiveCutLengthInches;
  const totalYards = roundUpToQuarterYard(totalFabricLengthInches / 36);

  return {
    piecesPerStrip,
    stripsToCut,
    totalYards,
    effectiveCutWidthInches,
    effectiveCutLengthInches,
    totalFabricLengthInches,
  };
}
