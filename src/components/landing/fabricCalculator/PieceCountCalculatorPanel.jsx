import { useMemo, useState } from "react";
import {
  calculatePieceCountRequirements,
  fromInches,
  parseCalculatorNumber,
  toInches,
  UNITS,
} from "../../../utils/fabricCalculatorUtils.js";

function PieceCountCalculatorPanel({ unit, usableFabricWidth }) {
  const [piecesNeeded, setPiecesNeeded] = useState("");
  const [cutWidth, setCutWidth] = useState("");
  const [cutLength, setCutLength] = useState("");
  const [seamAllowance, setSeamAllowance] = useState("");
  const unitLabel = unit === UNITS.CENTIMETERS ? "cm" : "in";

  const results = useMemo(() => {
    const needed = parseCalculatorNumber(piecesNeeded);
    const widthInches = toInches(parseCalculatorNumber(cutWidth), unit);
    const lengthInches = toInches(parseCalculatorNumber(cutLength), unit);
    const seamInches = toInches(parseCalculatorNumber(seamAllowance), unit);
    const usableWidthInches = toInches(
      parseCalculatorNumber(usableFabricWidth),
      unit,
    );

    return calculatePieceCountRequirements({
      piecesNeeded: needed,
      cutWidthInches: widthInches,
      cutLengthInches: lengthInches,
      seamAllowanceInches: seamInches,
      usableWidthInches,
    });
  }, [
    piecesNeeded,
    cutWidth,
    cutLength,
    seamAllowance,
    usableFabricWidth,
    unit,
  ]);

  return (
    <div className="grid gap-6">
      <div className="grid gap-2 sm:grid-cols-4">
        <label className="calculator-label">
          Pieces needed
          <input
            type="number"
            min="0"
            step="1"
            placeholder="120"
            value={piecesNeeded}
            onChange={(event) => setPiecesNeeded(event.target.value)}
            className="calculator-input"
          />
        </label>

        <label className="calculator-label">
          Piece width ({unitLabel})
          <input
            type="number"
            min="0"
            step="0.1"
            placeholder="5"
            value={cutWidth}
            onChange={(event) => setCutWidth(event.target.value)}
            className="calculator-input"
          />
        </label>

        <label className="calculator-label">
          Piece length ({unitLabel})
          <input
            type="number"
            min="0"
            step="0.1"
            placeholder="5"
            value={cutLength}
            onChange={(event) => setCutLength(event.target.value)}
            className="calculator-input"
          />
        </label>

        <label className="calculator-label">
          Seam allowance ({unitLabel})
          <input
            type="number"
            min="0"
            step="0.1"
            placeholder="0"
            value={seamAllowance}
            onChange={(event) => setSeamAllowance(event.target.value)}
            className="calculator-input"
          />
        </label>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
        <h4 className="mb-3 text-xl font-semibold text-slate-900">
          Sub-cutting summary
        </h4>
        <div className="grid gap-3 text-sm text-slate-700">
          <p>
            <strong>Total yardage needed:</strong>{" "}
            {results.totalYards.toFixed(2)} yards
          </p>
          <p>
            <strong>Pieces per strip:</strong> {results.piecesPerStrip}
          </p>
          <p>
            <strong>Strips to cut:</strong> {results.stripsToCut}
          </p>
          <p>
            <strong>Effective cut size:</strong>{" "}
            {fromInches(results.effectiveCutWidthInches, unit).toFixed(1)}{" "}
            {unitLabel} ×{" "}
            {fromInches(results.effectiveCutLengthInches, unit).toFixed(1)}{" "}
            {unitLabel}
          </p>
        </div>
      </div>
    </div>
  );
}

export default PieceCountCalculatorPanel;
