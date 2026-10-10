import { useNavigate } from "react-router-dom";

function CustomizeShapesGuide() {
  const sections = [
    { id: "overview", label: "Overview" },
    { id: "pick-a-shape", label: "Pick a Shape" },
    { id: "resize-and-adjust", label: "Resize & Adjust" },
    { id: "edit-a-path", label: "Edit a Path" },
    { id: "quick-reference", label: "Quick Reference" },
  ];

  const navigate = useNavigate();

  return (
    <div className="app">
      <main className="mx-auto my-16 max-w-screen-2xl px-8">
        <div className="flex flex-wrap gap-4 mb-4">
            <button type="button" className="btn-nav-blue" onClick={() => navigate("/")}>
            Home
          </button>
            <button type="button" className="btn-nav-blue" onClick={() => navigate("/block-editor")}>
            Block Design Canvas
          </button>
        </div>
        <section className="rounded-xl bg-white p-8 shadow-2xl shadow-slate-200/60">
          <h2 className="mb-1 text-2xl font-semibold text-theme-blue">Customize Shapes Tutorial</h2>
          <p className="mb-6 max-w-3xl text-sm leading-6 text-slate-700">
            Learn how to start with a basic quilting shape and turn it into a custom design for your
            block.
          </p>

          <nav className="mb-8 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-3">
            <ul className="flex min-w-max items-center gap-2 text-sm font-medium text-slate-700">
              {sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="rounded-lg border border-slate-200 bg-white px-4 py-2 transition hover:border-theme-blue hover:text-theme-blue"
                  >
                    {section.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-8">
            <article id="overview" className="rounded-xl border border-slate-200 bg-slate-50 p-6">
              <h3 className="mb-3 text-xl font-semibold text-slate-900">Overview</h3>
              <p className="text-sm leading-6 text-slate-700">
                The Customize Shapes tutorial shows you how to start with a basic quilting shape and
                turn it into a custom design. You can change the shape type, resize it, move it,
                refine its outline, and use it within your block.
              </p>
            </article>

            <article
              id="pick-a-shape"
              className="rounded-xl border border-slate-200 bg-slate-50 p-6"
            >
              <h3 className="mb-3 text-xl font-semibold text-slate-900">
                Pick a Shape and Start Customizing
              </h3>
              <p className="mb-5 text-sm leading-6 text-slate-700">
                Use this step-by-step workflow to turn a standard shape into a custom piece for your
                block design.
              </p>

              <ol className="space-y-5 pl-5 text-sm leading-6 text-slate-700">
                <li>
                  <div className="mb-1 font-semibold text-slate-900">1. Select the shape</div>
                  Click any shape on the canvas. The properties panel updates so you can edit the
                  piece you selected.
                </li>
                <li>
                  <div className="mb-1 font-semibold text-slate-900">
                    2. Choose a different shape
                  </div>
                  If you want a new silhouette, switch to another shape from the available options.
                  This lets you begin with one foundation piece and adjust it to fit your design.
                </li>
                <li>
                  <div className="mb-1 font-semibold text-slate-900">3. Refine the placement</div>
                  Drag the shape to position it in the block and use the transform handles to adjust
                  its size visually.
                </li>
                <li>
                  <div className="mb-1 font-semibold text-slate-900">4. Make it your own</div>
                  Continue tweaking the size, proportions, and styling until the shape matches your
                  quilting idea.
                </li>
              </ol>
            </article>

            <article
              id="resize-and-adjust"
              className="rounded-xl border border-slate-200 bg-slate-50 p-6"
            >
              <h3 className="mb-3 text-xl font-semibold text-slate-900">Resize & Adjust</h3>
              <p className="mb-4 text-sm leading-6 text-slate-700">
                Once a shape is selected, you can adjust it in several ways:
              </p>
              <ul className="list-disc space-y-2 pl-6 text-sm leading-6 text-slate-700">
                <li>Change the width, height, and radius values in the size controls.</li>
                <li>
                  Use the Aspect Ratio toggle to keep a balanced shape or unlock custom proportions.
                </li>
                <li>Flip it horizontally or vertically for mirrored details.</li>
                <li>Update the fill, color, and styling from the properties panel.</li>
              </ul>
            </article>

            <article
              id="edit-a-path"
              className="rounded-xl border border-slate-200 bg-slate-50 p-6"
            >
              <h3 className="mb-3 text-xl font-semibold text-slate-900">Edit a Path</h3>
              <p className="mb-4 text-sm leading-6 text-slate-700">
                The path tools let you turn a basic shape into a more distinctive quilting piece
                with a custom outline.
              </p>

              <ol className="list-decimal space-y-3 pl-6 text-sm leading-6 text-slate-700">
                <li>
                  <strong>Select the shape</strong> you want to reshape.
                </li>
                <li>
                  <strong>Choose Add Path</strong> or <strong>Edit Path</strong> from the shape
                  actions menu.
                </li>
                <li>
                  <strong>Adjust the anchor points</strong> to reshape the outline and match your
                  design idea.
                </li>
                <li>
                  <strong>Save the refinement</strong> and continue adjusting until the custom piece
                  looks just right in your block.
                </li>
              </ol>
            </article>

            <article
              id="quick-reference"
              className="rounded-3xl border border-slate-200 bg-slate-50 p-6"
            >
              <h3 className="mb-3 text-xl font-semibold text-slate-900">Quick Reference</h3>
              <ul className="list-disc space-y-2 pl-6 text-sm leading-6 text-slate-700">
                <li>Click a shape to select it.</li>
                <li>Use the properties panel to change size and shape settings.</li>
                <li>
                  Turn Aspect Ratio on or off depending on whether you want a proportional or custom
                  shape.
                </li>
                <li>Use Add Path or Edit Path to build custom outlines.</li>
                <li>Use the arrow keys to nudge a selected shape into place.</li>
              </ul>
            </article>
          </div>
        </section>
      </main>
    </div>
  );
}

export default CustomizeShapesGuide;
