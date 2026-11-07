import { useMemo, useState } from "react";
import {
  calculateBackingRequirements,
  fromInches,
  parseCalculatorNumber,
  toInches,
  UNITS,
} from "../../../utils/fabricCalculatorUtils.js";

function BackingCalculatorPanel({ unit, usableFabricWidth }) {
  const [quiltWidth, setQuiltWidth] = useState("");
  const [quiltLength, setQuiltLength] = useState("");
  const [excess, setExcess] = useState("");
  const unitLabel = unit === UNITS.CENTIMETERS ? "cm" : "in";

  const results = useMemo(() => {
    const widthInches = toInches(parseCalculatorNumber(quiltWidth), unit);
    const lengthInches = toInches(parseCalculatorNumber(quiltLength), unit);
    const excessInches = toInches(parseCalculatorNumber(excess), unit);
    const usableWidthInches = toInches(
      parseCalculatorNumber(usableFabricWidth),
      unit,
    );

    return calculateBackingRequirements({
      widthInches,
      lengthInches,
      usableWidthInches,
      excessInches,
    });
  }, [quiltWidth, quiltLength, excess, usableFabricWidth, unit]);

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
          Backing excess ({unitLabel})
          <input
            type="number"
            min="0"
            step="0.1"
            placeholder="4"
            value={excess}
            onChange={(event) => setExcess(event.target.value)}
            className="calculator-input"
          />
        </label>
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-6">
        <h4 className="mb-3 text-sm sm:text-base font-semibold text-slate-900">
          Backing options
        </h4>
        <div className="grid gap-3 text-xs sm:text-sm text-slate-700">
          <p>
            <strong>Vertical layout:</strong> {results.verticalYards.toFixed(2)}{" "}
            yards across {results.verticalPanels} panels
          </p>
          <p>
            <strong>Horizontal layout:</strong>{" "}
            {results.horizontalYards.toFixed(2)} yards across{" "}
            {results.horizontalPanels} panels
          </p>
          <p>
            <strong>Required backing dimensions:</strong>{" "}
            {fromInches(results.requiredWidth, unit).toFixed(1)} {unitLabel}{" "}
            wide by {fromInches(results.requiredLength, unit).toFixed(1)}{" "}
            {unitLabel} long
          </p>
        </div>
      </div>
    </div>
  );
}

export default BackingCalculatorPanel;
