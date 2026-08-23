import FabricCalculatorSection from "../fabricCalculator/FabricCalculatorSection.jsx";

function FabricCalculator() {
  return (
    <div className="app">
      <main className="mx-auto my-16 max-w-screen-2xl px-8">
        <section className="rounded-[28px] bg-white p-8 shadow-2xl shadow-slate-200/60">
          <h2 className="mb-1 text-2xl font-semibold text-theme-blue">
            Fabric Calculator
          </h2>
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
