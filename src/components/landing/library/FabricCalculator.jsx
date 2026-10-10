import FabricCalculatorSection from "../fabricCalculator/FabricCalculatorSection.jsx";
import { useNavigate } from "react-router-dom";

function FabricCalculator() {
  const navigate = useNavigate();

  return (
    <div className="app">
      <main className="mx-auto my-16 max-w-screen-2xl px-8">
        <div className="mb-6 flex flex-wrap items-center justify-end gap-4">
          <div className="flex flex-wrap gap-4">
            <button type="button" className="btn-nav-blue" onClick={() => navigate("/")}>
              Home Page
            </button>
             <button type="button" className="btn-nav-blue" onClick={() => navigate("/block-editor")}>
              Block Design Canvas
            </button>
             <button type="button" className="btn-nav-blue" onClick={() => navigate("/quilt-editor")}>
              Quilt Design Canvas
            </button>
          </div>
        </div>
        <section className="rounded-xl bg-white p-8 shadow-2xl shadow-slate-200/60">
          <h2 className="mb-1 text-2xl font-semibold text-theme-blue">Fabric Calculator</h2>
          <p className="mb-6 max-w-3xl text-sm leading-6 text-slate-700">
            Calculate fabric requirements for blocks, bindings, and backings.
          </p>
          <FabricCalculatorSection />
        </section>
      </main>
    </div>
  );
}

export default FabricCalculator;
