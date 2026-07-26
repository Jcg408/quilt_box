import { useMemo, useState } from "react";
import {
  calculateBackingRequirements,
  fromInches,
  parseCalculatorNumber,
  toInches,
  UNITS,
} from "../../../utils/fabricCalculatorUtils.js";

function BackingCalculatorPanel({ unit, usableFabricWidth }) {
  const [quiltWidth, setQuiltWidth] = useState("60");
  const [quiltLength, setQuiltLength] = useState("70");
  const [overage, setOverage] = useState("8");
  const unitLabel = unit === UNITS.CENTIMETERS ? "cm" : "in";

  const results = useMemo(() => {
    const widthInches = toInches(parseCalculatorNumber(quiltWidth), unit);
    const lengthInches = toInches(parseCalculatorNumber(quiltLength), unit);
    const overageInches = toInches(parseCalculatorNumber(overage), unit);
    const usableWidthInches = toInches(
      parseCalculatorNumber(usableFabricWidth),
      unit,
    );

    return calculateBackingRequirements({
      widthInches,
      lengthInches,
      usableWidthInches,
      overageInches,
    });
  }, [quiltWidth, quiltLength, overage, usableFabricWidth, unit]);

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="grid gap-2 text-sm font-semibold text-slate-700">
          Quilt width ({unitLabel})
          <input
            type="number"
            min="0"
            step="0.1"
            value={quiltWidth}
            onChange={(event) => setQuiltWidth(event.target.value)}
            className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
          />
        </label>

        <label className="grid gap-2 text-sm font-semibold text-slate-700">
          Quilt length ({unitLabel})
          <input
            type="number"
            min="0"
            step="0.1"
            value={quiltLength}
            onChange={(event) => setQuiltLength(event.target.value)}
            className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
          />
        </label>

        <label className="grid gap-2 text-sm font-semibold text-slate-700">
          Backing overage ({unitLabel})
          <input
            type="number"
            min="0"
            step="0.1"
            value={overage}
            onChange={(event) => setOverage(event.target.value)}
            className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
          />
        </label>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
        <h4 className="mb-3 text-xl font-semibold text-slate-900">
          Backing options
        </h4>
        <div className="grid gap-3 text-sm text-slate-700">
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
