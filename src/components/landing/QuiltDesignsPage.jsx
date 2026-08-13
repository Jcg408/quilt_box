import QuiltDesignList from "./QuiltDesignList.jsx";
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
              Add Quilt Design
            </button>
          </div>
        </div>

        <QuiltDesignList
          quilts={quilts}
          loading={loading}
          error={error}
          onEdit={handleOpenEditDialog}
          onDelete={handleDeleteQuilt}
          onDownload={handleDownloadQuilt}
        />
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
