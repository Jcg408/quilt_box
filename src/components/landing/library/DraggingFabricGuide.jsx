import { useNavigate } from "react-router-dom"; 

function DraggingFabricGuide() {
  const sections = [
    { id: "overview", label: "Overview" },
    { id: "drag-fabric-image", label: "Drag Fabric Image" },
    { id: "tips", label: "Tips" },
  ];

  const navigate = useNavigate();

  return (
    <div className="app">
      <main className="mx-auto my-16 max-w-screen-2xl px-8">
        <div className="flex flax-wrap gap-4 mb-4">
          <button type="button" className="btn-nav-blue" onClick={() => navigate("/")}>
              Home Page
            </button>
            <button type="button" className="btn-nav-blue" onClick={() => navigate("/block-editor")}>
              Block Design Editor
            </button>
        </div>
        <section className="rounded-[28px] bg-white p-8 shadow-2xl shadow-slate-200/60">
          <h2 className="mb-1 text-2xl font-semibold text-theme-blue">
            Dragging Fabric Image Tutorial
          </h2>
          <p className="mb-6 max-w-3xl text-sm leading-6 text-slate-700">
            Learn how to move a fabric image into place so your quilt block aligns precisely.
          </p>

          <nav className="mb-8 overflow-x-auto rounded-2xl border border-slate-200 bg-slate-50 p-3">
            <ul className="flex min-w-max items-center gap-2 text-sm font-medium text-slate-700">
              {sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="rounded-full border border-slate-200 bg-white px-4 py-2 transition hover:border-theme-blue hover:text-theme-blue"
                  >
                    {section.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-8">
            <article id="overview" className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
              <h3 className="mb-3 text-xl font-semibold text-slate-900">Overview</h3>
              <p className="text-sm leading-6 text-slate-700">
                The Dragging Fabric Image tutorial shows you how to move a fabric image into place
                so you can line up your block and start building your quilt design precisely.
              </p>
            </article>

            <article
              id="drag-fabric-image"
              className="rounded-3xl border border-slate-200 bg-slate-50 p-6"
            >
              <h3 className="mb-3 text-xl font-semibold text-slate-900">Drag a Fabric Image</h3>
              <ol className="space-y-4 pl-5 text-sm leading-6 text-slate-700">
                <li>
                  <div className="mb-1 font-semibold text-slate-900">
                    1. Select the fabric image
                  </div>
                  Click the fabric image you want to move so it becomes the active layer.
                </li>
                <li>
                  <div className="mb-1 font-semibold text-slate-900">2. Click and drag</div>
                  Hold the mouse down and move the image to the location you want within the block.
                </li>
                <li>
                  <div className="mb-1 font-semibold text-slate-900">
                    3. Fine-tune the placement
                  </div>
                  Make small adjustments until the fabric aligns perfectly with your design and
                  block layout.
                </li>
              </ol>
            </article>

            <article id="tips" className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
              <h3 className="mb-3 text-xl font-semibold text-slate-900">Dragging Tips</h3>
              <ul className="list-disc space-y-2 pl-6 text-sm leading-6 text-slate-700">
                <li>Use slow, steady movements for accurate placement.</li>
                <li>Zoom in for more precise alignment.</li>
                <li>Check the image edges before locking the layout in place.</li>
                <li>Use the block guides to help line up each fabric image cleanly.</li>
              </ul>
            </article>
          </div>
        </section>
      </main>
    </div>
  );
}

export default DraggingFabricGuide;
