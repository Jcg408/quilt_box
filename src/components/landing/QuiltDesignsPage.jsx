import Tooltip from "../ui/Tooltip.jsx";
import pencilIcon from "../../svgs/pencil.svg";
import trashIcon from "../../svgs/trash.svg";
import { useQuiltDesignsPage } from "../../hooks/useQuiltDesignsPage.js";
import AddQuiltDialog from "./AddQuiltDialog.jsx";

function QuiltDesignsPage() {
  const {
    quilts,
    loading,
    saving,
    error,
    isDialogOpen,
    editingQuilt,
    handleOpenDialog,
    handleOpenEditDialog,
    handleCloseDialog,
    handleQuiltSubmit,
    handleDeleteQuilt,
    navigateHome,
    navigateEditor,
  } = useQuiltDesignsPage();

  return (
    <div className="app">
      <main className="my-14 mx-4 max-w-screen-2xl px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 px-2 sm:px-6">
          <div>
            <h2 className="text-3xl font-semibold text-theme-blue">
              Quilt Design Gallery
            </h2>
            <p className="max-w-2xl text-sm leading-6 text-slate-700">
              Browse your saved quilt designs and keep track of your projects.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className="rounded-2xl bg-theme-blue px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#09537b]"
              onClick={navigateHome}
            >
              Home Page
            </button>
            <button
              type="button"
              className="rounded-2xl bg-theme-blue px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#09537b]"
              onClick={navigateEditor}
            >
              Block Design Canvas
            </button>
            <button
              type="button"
              className="rounded-2xl bg-theme-blue px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#09537b]"
              onClick={handleOpenDialog}
            >
              Add Quilt Design
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-12 text-center text-slate-600">
            Loading quilt designs...
          </div>
        ) : quilts.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-12 text-center text-slate-600">
            <p className="mb-3 text-lg font-semibold text-slate-900">
              No quilt designs yet
            </p>
            <p className="text-sm text-slate-600">
              Click Add Quilt Design to create your first project entry.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 px-4 sm:px-6">
            {quilts.map((quilt, index) => (
              <div
                key={`${quilt.name ?? "quilt"}-${index}`}
                className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                {quilt.image_url && (
                  <div className="mb-4 overflow-hidden rounded-3xl border border-slate-200 bg-slate-50">
                    <img
                      src={quilt.image_url}
                      alt={quilt.name || "Quilt image"}
                      className="h-40 w-full object-cover"
                    />
                  </div>
                )}

                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3">
                  <h4 className="text-lg font-semibold text-theme-blue">
                    {quilt.name || "Untitled Quilt"}
                  </h4>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-normal text-slate-500">
                    {quilt.status || "Not specified"}
                  </span>
                </div>
                <div>
                  <h5 className="uppercase text-theme-blue text-sm mb-1">
                    Construction
                  </h5>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {quilt.construction?.top && (
                    <div>
                      <p className="text-xs text-semibold uppercase text-theme-blue mb-0.5">
                        Top
                      </p>
                      <p className="text-xs text-theme-blue">
                        {quilt.construction.top}
                      </p>
                    </div>
                  )}
                  {quilt.construction?.filler && (
                    <div>
                      <p className="text-xs text-semibold uppercase text-theme-blue mb-0.5">
                        Filler
                      </p>
                      <p className="text-xs text-theme-blue">
                        {quilt.construction.filler}
                      </p>
                    </div>
                  )}
                  {quilt.construction?.bottom && (
                    <div>
                      <p className="text-xs uppercase tracking-[0.17em] text-theme-blue mb-0.5">
                        Bottom
                      </p>
                      <p className="mt-1 text-xs text-theme-blue">
                        {quilt.construction.bottom}
                      </p>
                    </div>
                  )}
                  {quilt.quilting && (
                    <div>
                      <p className="text-xs uppercase tracking-normal text-theme-blue mb-0.5">
                        Quilting
                      </p>
                      <p className="text-xs text-theme-blue">
                        {quilt.quilting}
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-3 grid gap-4 sm:grid-cols-2 text-sm text-theme-blue">
                  {quilt.designed_by && (
                    <div>
                      <p className="text-sm uppercase tracking-normal text-theme-blue">
                        Designed by
                      </p>
                      <p className="mb-2">{quilt.designed_by}</p>
                    </div>
                  )}
                  {quilt.created_by && (
                    <div>
                      <p className="text-sm uppercase tracking-normal text-theme-blue">
                        Created by
                      </p>
                      <p className="mb-2">{quilt.created_by}</p>
                    </div>
                  )}
                </div>

                {quilt.notes && (
                  <div>
                    <p className="mt-1 text-xs uppercase tracking-normal text-theme-blue">
                      Notes:
                    </p>
                    <p className="text-sm leading-5 text-theme-blue line-clamp-3">
                      {quilt.notes}
                    </p>
                  </div>
                )}

                <div className="mt-4 flex items-center justify-end gap-2">
                  <Tooltip label="Edit" position="top">
                    <button
                      type="button"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200/70 bg-transparent text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                      aria-label="Edit quilt design"
                      onClick={() => handleOpenEditDialog(quilt)}
                    >
                      <img src={pencilIcon} alt="Edit" className="h-4 w-4" />
                    </button>
                  </Tooltip>
                  <Tooltip label="Delete" position="top">
                    <button
                      type="button"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200/70 bg-transparent text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                      aria-label="Delete quilt design"
                      onClick={() => handleDeleteQuilt(quilt)}
                    >
                      <img src={trashIcon} alt="Delete" className="h-4 w-4" />
                    </button>
                  </Tooltip>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <AddQuiltDialog
        isOpen={isDialogOpen}
        quilt={editingQuilt}
        onClose={handleCloseDialog}
        onSubmit={handleQuiltSubmit}
        uploading={saving}
        error={error}
        mode={editingQuilt ? "edit" : "create"}
      />
    </div>
  );
}

export default QuiltDesignsPage;
