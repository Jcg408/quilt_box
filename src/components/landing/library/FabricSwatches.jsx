import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useImportImages } from "../../../hooks/useImportImages.js";
import FabricSwatchCard from "../FabricSwatchCard.jsx";
import FabricSwatchUploadDialog from "../FabricSwatchUploadDialog.jsx";

function FabricSwatchesPage() {
  const navigate = useNavigate();
  const {
    swatches,
    loading,
    error,
    createSwatch,
    updateSwatch,
    deleteSwatch,
    clearError,
  } = useImportImages(true);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSwatch, setEditingSwatch] = useState(null);

  const handleOpenDialog = useCallback(() => {
    clearError();
    setEditingSwatch(null);
    setIsDialogOpen(true);
  }, [clearError]);

  const handleEditSwatch = useCallback(
    (swatch) => {
      clearError();
      setEditingSwatch(swatch);
      setIsDialogOpen(true);
    },
    [clearError],
  );

  const handleCloseDialog = useCallback(() => {
    clearError();
    setEditingSwatch(null);
    setIsDialogOpen(false);
  }, [clearError]);

  const handleDialogSubmit = useCallback(
    async (formData) => {
      if (editingSwatch) {
        await updateSwatch(editingSwatch.id, formData);
      } else {
        await createSwatch(formData);
      }

      setEditingSwatch(null);
      setIsDialogOpen(false);
    },
    [createSwatch, editingSwatch, updateSwatch],
  );

  const handleDeleteSwatch = useCallback(
    async (swatchId) => {
      if (!window.confirm("Delete this fabric swatch?")) {
        return;
      }

      try {
        await deleteSwatch(swatchId);
      } catch {
        // Error is handled inside the hook.
      }
    },
    [deleteSwatch],
  );

  const navigateHome = useCallback(() => navigate("/"), [navigate]);
  const navigateEditor = useCallback(
    () => navigate("/block-editor"),
    [navigate],
  );

  return (
    <div className="app">
      <main className="mx-auto my-16 max-w-screen-2xl px-8">
        <div className="mb-6 flex flex-wrap items-center justify-end gap-4">
          <div className="flex flex-wrap gap-4">
            <button
              type="button"
              className="btn-nav-blue"
              onClick={navigateHome}
            >
              Home Page
            </button>
            <button
              type="button"
              className="btn-nav-blue"
              onClick={navigateEditor}
            >
              Block Design Canvas
            </button>
            <button
              type="button"
              className="btn-nav-blue"
              onClick={handleOpenDialog}
            >
              Upload Fabric Image
            </button>
          </div>
        </div>

        <section className="rounded-[28px] bg-white p-8 shadow-2xl shadow-slate-200/60">
          <h2 className="sm:mb-1 sm:text-2xl font-semibold text-theme-blue">
            Fabric Samples
          </h2>
          <p className="mb-6 max-w-3xl text-sm leading-6 text-slate-700">
            Image files and descriptions.
          </p>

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

export default FabricSwatchesPage;
