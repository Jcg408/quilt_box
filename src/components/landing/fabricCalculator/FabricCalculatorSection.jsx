import { useState } from "react";
import { UNITS } from "../../../utils/fabricCalculatorUtils.js";
import BindingCalculatorPanel from "./BindingCalculatorPanel.jsx";
import BackingCalculatorPanel from "./BackingCalculatorPanel.jsx";
import PieceCountCalculatorPanel from "./PieceCountCalculatorPanel.jsx";

const calculatorTabs = [
  { id: "binding", label: "Binding" },
  { id: "backing", label: "Backing" },
  { id: "piece-count", label: "Piece count" },
];

function FabricCalculatorSection() {
  const [activePanel, setActivePanel] = useState("binding");
  const [unit, setUnit] = useState(UNITS.INCHES);
  const [usableFabricWidth, setUsableFabricWidth] = useState("43");

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl shadow-slate-200/60">
      <div className="mb-6 flex flex-col gap-4">
        <p className="max-w-2xl text-sm leading-6 text-slate-600">
          Choose binding, backing, or piece-count calculations. All results are
          computed in the browser and use the selected unit system.
        </p>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex w-fit items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                unit === UNITS.INCHES
                  ? "bg-theme-blue text-white"
                  : "text-slate-700 hover:bg-white"
              }`}
              onClick={() => setUnit(UNITS.INCHES)}
            >
              Inches
            </button>
            <button
              type="button"
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                unit === UNITS.CENTIMETERS
                  ? "bg-theme-blue text-white"
                  : "text-slate-700 hover:bg-white"
              }`}
              onClick={() => setUnit(UNITS.CENTIMETERS)}
            >
              Centimeters
            </button>
          </div>

          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <span>
              Usable fabric width ({unit === UNITS.CENTIMETERS ? "cm" : "in"})
            </span>
            <input
              type="number"
              min="0"
              step="0.1"
              value={usableFabricWidth}
              onChange={(event) => setUsableFabricWidth(event.target.value)}
              className="w-24 rounded-2xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
            />
          </label>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-3">
        {calculatorTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`rounded-2xl px-5 py-3 text-sm font-semibold transition ${
              activePanel === tab.id
                ? "bg-theme-blue text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
            onClick={() => setActivePanel(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activePanel === "binding" && (
        <BindingCalculatorPanel
          unit={unit}
          usableFabricWidth={usableFabricWidth}
        />
      )}
      {activePanel === "backing" && (
        <BackingCalculatorPanel
          unit={unit}
          usableFabricWidth={usableFabricWidth}
        />
      )}
      {activePanel === "piece-count" && (
        <PieceCountCalculatorPanel
          unit={unit}
          usableFabricWidth={usableFabricWidth}
        />
      )}
    </div>
  );
}

export default FabricCalculatorSection;
