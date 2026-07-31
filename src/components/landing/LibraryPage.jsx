import FabricCalculatorSection from "./fabricCalculator/FabricCalculatorSection.jsx";
import FabricSwatchCard from "./FabricSwatchCard.jsx";
import FabricSwatchUploadDialog from "./FabricSwatchUploadDialog.jsx";
import AddQuiltDialog from "./AddQuiltDialog.jsx";
import { useLibraryPage } from "../../hooks/useLibraryPage.js";

function LibraryPage() {
  const {
    selectedSection,
    swatches,
    loading,
    error,
    isDialogOpen,
    editingSwatch,
    quilts,
    isQuiltDialogOpen,
    handleOpenDialog,
    handleOpenQuiltDialog,
    handleEditSwatch,
    handleCloseDialog,
    handleCloseQuiltDialog,
    handleDialogSubmit,
    handleQuiltSubmit,
    handleDeleteSwatch,
    navigateHome,
    navigateEditor,
  } = useLibraryPage();

  return (
    <div className="app">
      <main className="mx-auto my-16 max-w-screen-2xl px-8">
        <div className="mb-6 flex flex-wrap items-center justify-end gap-4">
          <div className="flex flex-wrap gap-4">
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

            {selectedSection.value === "fabric-swatches" && (
              <button
                type="button"
                className="rounded-2xl bg-theme-blue px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#09537b]"
                onClick={handleOpenDialog}
              >
                Upload Fabric Image
              </button>
            )}

            {selectedSection.value === "quilt-designs" && (
              <button
                type="button"
                className="rounded-2xl bg-theme-blue px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#09537b]"
                onClick={handleOpenQuiltDialog}
              >
                Add Quilt Design
              </button>
            )}
          </div>
        </div>

        <section className="rounded-[28px] bg-white p-8 shadow-2xl shadow-slate-200/60">
          <h2 className="mb-1 text-2xl font-semibold text-theme-blue">
            {selectedSection.label}
          </h2>
          <p className="mb-6 max-w-3xl text-sm leading-6 text-slate-700">
            {selectedSection.description}
          </p>

          {selectedSection.value === "fabric-swatches" ? (
            <>
              {error && (
                <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {error}
                </div>
              )}

              {loading ? (
                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-12 text-center text-slate-600">
                  Loading fabric swatches...
                </div>
              ) : swatches.length === 0 ? (
                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-12 text-center text-slate-600">
                  <p className="mb-3 text-lg font-semibold text-slate-900">
                    No fabric swatches yet
                  </p>
                  <p className="text-sm text-slate-600">
                    Upload a fabric image to build your fabric library.
                  </p>
                </div>
              ) : (
                <div className="grid gap-y-6 gap-x-8 xl:grid-cols-2">
                  {swatches.map((swatch) => (
                    <FabricSwatchCard
                      key={swatch.id}
                      swatch={swatch}
                      onEdit={() => handleEditSwatch(swatch)}
                      onDelete={() => handleDeleteSwatch(swatch.id)}
                    />
                  ))}
                </div>
              )}
            </>
          ) : selectedSection.value === "fabric-calculator" ? (
            <FabricCalculatorSection />
          ) : selectedSection.value === "quilt-designs" ? (
            <div className="space-y-6">
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-8">
                <h3 className="mb-3 text-xl font-semibold text-slate-900">
                  Quilt Designs library
                </h3>
                <p className="text-sm leading-6 text-slate-600">
                  Track your projects with progress, construction notes, and
                  important details.
                </p>
              </div>

              {quilts.length === 0 ? (
                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-12 text-center text-slate-600">
                  <p className="mb-3 text-lg font-semibold text-slate-900">
                    No quilt designs yet
                  </p>
                  <p className="text-sm text-slate-600">
                    Click Add Quilt Design to create your first project entry.
                  </p>
                </div>
              ) : (
                <div className="grid gap-6 xl:grid-cols-2">
                  {quilts.map((quilt, index) => (
                    <div
                      key={`${quilt.name ?? "quilt"}-${index}`}
                      className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
                    >
                      <h4 className="mb-2 text-xl font-semibold text-slate-900">
                        {quilt.name || "Untitled Quilt"}
                      </h4>
                      <p className="text-sm text-slate-500">
                        Status: {quilt.status || "Not specified"}
                      </p>
                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        {quilt.constructionTop && (
                          <div>
                            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                              Construction Top
                            </p>
                            <p className="mt-1 text-sm text-slate-700">
                              {quilt.constructionTop}
                            </p>
                          </div>
                        )}
                        {quilt.filler && (
                          <div>
                            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                              Filler
                            </p>
                            <p className="mt-1 text-sm text-slate-700">
                              {quilt.filler}
                            </p>
                          </div>
                        )}
                        {quilt.stitching && (
                          <div>
                            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                              Stitching
                            </p>
                            <p className="mt-1 text-sm text-slate-700">
                              {quilt.stitching}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
              <h3 className="mb-3 text-xl font-semibold text-slate-900">
                Coming soon
              </h3>
              <p className="text-sm leading-6 text-slate-600">
                This section will display content relevant to{" "}
                {selectedSection.label.toLowerCase()}.
              </p>
            </div>
          )}
        </section>
      </main>

      <FabricSwatchUploadDialog
        key={`${editingSwatch ? `edit-${editingSwatch.id}` : "create"}-${isDialogOpen}`}
        isOpen={isDialogOpen}
        onClose={handleCloseDialog}
        onSubmit={handleDialogSubmit}
        uploading={loading}
        error={error}
        mode={editingSwatch ? "edit" : "create"}
        swatch={editingSwatch}
      />

      <AddQuiltDialog
        isOpen={isQuiltDialogOpen}
        onClose={handleCloseQuiltDialog}
        onSubmit={handleQuiltSubmit}
      />
    </div>
  );
}

export default LibraryPage;
