import { useNavigate } from "react-router-dom";

function QuiltDimensionGuide() {
  const navigate = useNavigate();

  return (
    <div className="app">
      <main className="mx-auto my-16 max-w-5xl px-6">
        <div className="mb-4 flex flex-wrap gap-4">
          <button type="button" className="btn-nav-blue" onClick={() => navigate("/")}>
            Home Page
          </button>
          <button type="button" className="btn-nav-blue" onClick={() => navigate("/block-editor")}>
            Block Design Canvas
          </button>
          <button type="button" className="btn-nav-blue" onClick={() => navigate("/quilt-editor")}>
            Quilt Design Canvas
          </button>
          <button type="button" className="btn-nav-blue" onClick={() => navigate("/references")}>
            Fabric Calculator
          </button>
        </div>

        <section className="rounded border border-slate-200 bg-white p-6">
          <h2 className="mb-2 text-2xl font-semibold text-theme-blue">Standard Quilt Dimensions</h2>
          <p className="mb-6 text-sm leading-6 text-slate-700">
            Quilt sizes that range according to bed size.
          </p>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm text-slate-700 sm:text-base">
                <thead className="bg-slate-100 text-theme-blue">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold sm:px-6">
                      Quilt Size
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold sm:px-6">
                      Dimensions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-slate-200">
                    <td className="px-4 py-3 font-semibold text-theme-blue sm:px-6">Crib / Baby</td>
                    <td className="px-4 py-3 sm:px-6">36" x 52" - 45" x 60"</td>
                  </tr>
                  <tr className="border-t border-slate-200 bg-white/50">
                    <td className="px-4 py-3 font-semibold text-theme-blue sm:px-6">Toddler</td>
                    <td className="px-4 py-3 sm:px-6">42" x 58" - 48" x 64"</td>
                  </tr>
                  <tr className="border-t border-slate-200">
                    <td className="px-4 py-3 font-semibold text-theme-blue sm:px-6">Lap</td>
                    <td className="px-4 py-3 sm:px-6">50" x 65" - 55" x 70"</td>
                  </tr>
                  <tr className="border-t border-slate-200 bg-white/50">
                    <td className="px-4 py-3 font-semibold text-theme-blue sm:px-6">Twin</td>
                    <td className="px-4 py-3 sm:px-6">58" x 85" - 81" x 105"</td>
                  </tr>
                  <tr className="border-t border-slate-200">
                    <td className="px-4 py-3 font-semibold text-theme-blue sm:px-6">Full</td>
                    <td className="px-4 py-3 sm:px-6">74" x 85" - 88" x 105"</td>
                  </tr>
                  <tr className="border-t border-slate-200 bg-white/50">
                    <td className="px-4 py-3 font-semibold text-theme-blue sm:px-6">European Double</td>
                    <td className="px-4 py-3 sm:px-6">79" x 79" - 88" x 88"</td>
                  </tr>
                  <tr className="border-t border-slate-200">
                    <td className="px-4 py-3 font-semibold text-theme-blue sm:px-6">Queen</td>
                    <td className="px-4 py-3 sm:px-6">80" x 90" - 100" x 115"</td>
                  </tr>
                  <tr className="border-t border-slate-200 bg-white/50">
                    <td className="px-4 py-3 font-semibold text-theme-blue sm:px-6">King</td>
                    <td className="px-4 py-3 sm:px-6">96" x 90" - 116" x 115"</td>
                  </tr>
                  <tr className="border-t border-slate-200">
                    <td className="px-4 py-3 font-semibold text-theme-blue sm:px-6">California King</td>
                    <td className="px-4 py-3 sm:px-6">92" x 94" - 112" x 119"</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default QuiltDimensionGuide;
