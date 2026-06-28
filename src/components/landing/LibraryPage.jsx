import { useParams, useNavigate } from "react-router-dom";

const sections = [
  {
    value: "quilt-patterns",
    label: "Quilt Patterns & Designs",
    description:
      "PDFs and images uploaded for reference, with notes for each pattern.",
  },
  {
    value: "fabric-swatches",
    label: "Fabric Swatches",
    description:
      "Image files of fabric samples for color and texture reference.",
  },
  {
    value: "reference-materials",
    label: "Reference Materials",
    description: "General quilting supplies and informational reference lists.",
  },
  {
    value: "how-to",
    label: "How To ...",
    description:
      "Instructional articles, videos, and quilting technique guides.",
  },
];

function LibraryPage() {
  const { section } = useParams();
  const navigate = useNavigate();
  const selectedSection =
    sections.find((item) => item.value === section) || sections[0];

  return (
    <div className="app">
      <main className="mx-auto my-16 max-w-6xl px-6">
        <div className="mb-8">
          <button
            type="button"
            className="mb-4 rounded-2xl bg-theme-blue px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#09537b]"
            onClick={() => navigate("/")}
          >
            ← Back to Home
          </button>

          <div className="max-w-xs">
            <label
              htmlFor="library-section"
              className="mb-2 block text-xs font-semibold uppercase tracking-[0.16em] text-slate-600"
            >
              Select a library section
            </label>
            <select
              id="library-section"
              className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-2 text-sm text-slate-900 outline-none transition focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
              value={selectedSection.value}
              onChange={(event) => {
                navigate(`/library/${event.target.value}`);
              }}
            >
              {sections.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <section className="rounded-[28px] bg-white p-8 shadow-2xl shadow-slate-200/60">
          <h2 className="mb-4 text-2xl font-semibold text-theme-blue">
            {selectedSection.label}
          </h2>
          <p className="mb-6 max-w-3xl text-sm leading-6 text-slate-700">
            {selectedSection.description}
          </p>

          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
            <h3 className="mb-3 text-xl font-semibold text-slate-900">
              Coming soon
            </h3>
            <p className="text-sm leading-6 text-slate-600">
              This section will display content relevant to{" "}
              {selectedSection.label.toLowerCase()}.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

export default LibraryPage;
