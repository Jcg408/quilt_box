import { useNavigate } from "react-router-dom";

const tutorialTopics = [
  {
    title: "Customize Shapes",
    description: "Change a basic shape into a custom pattern piece you can resize and refine.",
    path: "/library/how-to/customize-shapes",
  },
  {
    title: "Dragging Fabric Image",
    description: "Move fabric images into place with precision while building your block.",
    path: "/library/how-to/dragging-fabric-image",
  },
  {
    title: "Keyboard Shortcuts",
    description:
      "Quick reference for the essential editor shortcuts used while designing a quilt block.",
    path: "/library/keyboard-shortcuts",
  },
];

function DesignGuides() {
  const navigate = useNavigate();

  return (
    <div className="app">
      <main className="mx-auto my-16 max-w-screen-2xl px-8">
        <div className="mb-6 flex flex-wrap items-center justify-end gap-4">
          <div className="flex flex-wrap gap-4">
            <button type="button" className="btn-nav-blue" onClick={() => navigate("/")}>
              Home Page
            </button>
          </div>
        </div>
        <section className="rounded-[28px] bg-white p-8 shadow-2xl shadow-slate-200/60">
          <h2 className="mb-1 text-2xl font-semibold text-theme-blue">How To ...</h2>
          <p className="mb-6 max-w-3xl text-sm leading-6 text-slate-700">
            Browse the available guides and tips in this section. Each topic has its own guide page.
          </p>

          <div className="grid gap-6 md:grid-cols-2">
            {tutorialTopics.map((topic) => (
              <a
                key={topic.title}
                href={topic.path}
                className="rounded-3xl border border-slate-200 bg-slate-50 p-6 transition hover:border-theme-blue hover:bg-white hover:shadow-lg"
              >
                <h3 className="mb-3 text-xl font-semibold text-slate-900">{topic.title}</h3>
                <p className="text-sm leading-6 text-slate-700">{topic.description}</p>
              </a>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default DesignGuides;
