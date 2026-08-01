import FabricCalculatorSection from "./fabricCalculator/FabricCalculatorSection.jsx";
import FabricSwatchCard from "./FabricSwatchCard.jsx";
import FabricSwatchUploadDialog from "./FabricSwatchUploadDialog.jsx";
import { useLibraryPage } from "../../hooks/useLibraryPage.js";

function LibraryPage() {
  const {
    selectedSection,
    swatches,
    loading,
    error,
    isDialogOpen,
    editingSwatch,
    handleOpenDialog,
    handleEditSwatch,
    handleCloseDialog,
    handleDialogSubmit,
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
    </div>
  );
}

export default LibraryPage;
