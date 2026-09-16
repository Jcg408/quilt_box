import { useNavigate } from "react-router-dom";

function KeyboardShortcuts() {
  const shortcuts = [
    { keys: "Click", description: "Select a shape or block placement" },
    { keys: "Double-click", description: "Enter transform mode in the Block Editor" },
    { keys: "Enter", description: "Transform selected shape in the Block Editor" },
    { keys: "Escape", description: "Exit transform mode or cancel a paste target" },
    { keys: "Cmd/Ctrl + A", description: "Select all shapes or quilt block placements" },
    { keys: "Cmd/Ctrl + C", description: "Copy selection" },
    { keys: "Cmd/Ctrl + V", description: "Paste copied item" },
    { keys: "Cmd/Ctrl + Z", description: "Undo last action" },
    { keys: "Delete / Backspace", description: "Remove selected item" },
    { keys: "Arrow keys", description: "Nudge the selected shape or quilt block placement" },
    { keys: "Shift + Arrow", description: "Move in larger increments" },
    { keys: "Shift / Cmd + Click", description: "Multi-select in the Block Editor" },
    { keys: "Cmd/Ctrl + F", description: "Fill selected cells in the Quilt Editor" },
  ];

  const navigate = useNavigate();

  return (
    <div className="app">
      <main className="mx-auto my-16 max-w-5xl px-6">
        <div className="mb-4 flex flex-wrap gap-4">
          <button type="button" className="btn-nav-blue" onClick={() => navigate("/")}>
            Home Page
          </button>
          <button type="button" className="btn-nav-blue" onClick={() => navigate("/block-editor")}>
            Block Design Editor
          </button>
            <button type="button" className="btn-nav-blue" onClick={() => navigate("/quilt-editor")}>
            Quilt Design Editor
          </button>
        </div>

        <section className="border border-slate-200 bg-white p-6">
          <h2 className="mb-2 text-2xl font-semibold text-theme-blue">Keyboard Shortcuts</h2>
          <p className="mb-6 text-sm leading-6 text-slate-700">
            Shared shortcuts work across the editors, while a few actions are specific to either the
            Block Editor or the Quilt Editor.
          </p>

          <div className="border-t border-slate-200">
            {shortcuts.map(({ keys, description }) => (
              <div
                key={keys}
                className="flex flex-col gap-1 border-b border-slate-200 py-3 sm:flex-row sm:items-center"
              >
                <div className="w-full min-w-0 text-sm font-semibold text-theme-blue sm:max-w-[240px]">
                  {keys}
                </div>
                <div className="text-sm text-slate-700">{description}</div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default KeyboardShortcuts;
