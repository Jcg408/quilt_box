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
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xl shadow-slate-200/60">
      <div className="mb-6 flex flex-col gap-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              className={
                unit === UNITS.INCHES
                  ? "calculator-unit-button calculator-unit-button--active"
                  : "calculator-unit-button"
              }
              onClick={() => setUnit(UNITS.INCHES)}
            >
              Inches
            </button>
            <button
              type="button"
              className={
                unit === UNITS.CENTIMETERS
                  ? "calculator-unit-button calculator-unit-button--active"
                  : "calculator-unit-button"
              }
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
              className="w-24 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
            />
          </label>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-3">
        {calculatorTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={
              activePanel === tab.id
                ? "calculator-tab calculator-tab--active"
                : "calculator-tab"
            }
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
