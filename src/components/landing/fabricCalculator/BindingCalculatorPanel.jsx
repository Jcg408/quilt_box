import { useMemo, useState } from "react";
import {
  calculateBindingRequirements,
  fromInches,
  parseCalculatorNumber,
  toInches,
  UNITS,
} from "../../../utils/fabricCalculatorUtils.js";

function BindingCalculatorPanel({ unit, usableFabricWidth }) {
  const [quiltWidth, setQuiltWidth] = useState("");
  const [quiltLength, setQuiltLength] = useState("");
  const [stripWidth, setStripWidth] = useState("");

  const unitLabel = unit === UNITS.CENTIMETERS ? "cm" : "in";

  const results = useMemo(() => {
    const widthInches = toInches(parseCalculatorNumber(quiltWidth), unit);
    const lengthInches = toInches(parseCalculatorNumber(quiltLength), unit);
    const stripWidthInches = toInches(parseCalculatorNumber(stripWidth), unit);
    const usableWidthInches = toInches(
      parseCalculatorNumber(usableFabricWidth),
      unit,
    );

    return calculateBindingRequirements({
      widthInches,
      lengthInches,
      stripWidthInches,
      usableWidthInches,
    });
  }, [quiltWidth, quiltLength, stripWidth, usableFabricWidth, unit]);

  return (
    <div className="grid gap-4">
      <div className="grid sm:grid-cols-3">
        <label className="calculator-label">
          Quilt width ({unitLabel})
          <input
            type="number"
            min="0"
            step="0.1"
            placeholder="60"
            value={quiltWidth}
            onChange={(event) => setQuiltWidth(event.target.value)}
            className="calculator-input"
          />
        </label>

        <label className="calculator-label">
         Quilt length ({unitLabel})
          <input
            type="number"
            min="0"
            step="0.1"
            placeholder="72"
            value={quiltLength}
            onChange={(event) => setQuiltLength(event.target.value)}
            className="calculator-input"
          />
        </label>

        <label className="calculator-label">
          Binding width ({unitLabel})
          <select
            value={stripWidth}
            onChange={(event) => setStripWidth(event.target.value)}
            className="calculator-input"
          >
            <option value="">Select</option>
            <option value="1">1</option>
            <option value="2">1.5</option>
            <option value="2">2</option>
            <option value="2.25">2.25</option>
            <option value="2.5">2.5</option>
            <option value="3">3</option>
            <option value="3.5">3.5</option>
            <option value="4">4</option>
          </select>
        </label>
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-6">
        <h4 className="mb-3 text-sm sm:text-lg font-semibold text-slate-900">
          Estimated binding requirements
        </h4>
        <div className="grid gap-3 text-sm text-slate-700">
          <p>
            <strong>Total yardage:</strong> {results.yardsNeeded.toFixed(2)}{" "}
            yards
          </p>
          <p>
            <strong>Strips needed:</strong> {results.stripsNeeded}
          </p>
          <p>
            <strong>Total fabric length:</strong>{" "}
            {fromInches(results.totalFabricLengthInches, unit).toFixed(1)}{" "}
            {unitLabel}
          </p>
          <p>
            <strong>Perimeter computed:</strong>{" "}
            {fromInches(results.perimeter, unit).toFixed(1)} {unitLabel}
          </p>
        </div>
      </div>
    </div>
  );
}

export default BindingCalculatorPanel;
