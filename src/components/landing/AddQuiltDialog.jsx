import { useAddQuiltDialog } from "../../hooks/useAddQuiltDialog.js";

function AddQuiltDialog({
  isOpen,
  quilt,
  onClose,
  onSubmit,
  uploading,
  error,
  mode,
}) {
  const {
    STATUS_OPTIONS,
    TOP_OPTIONS,
    QUILTING_OPTIONS,
    name,
    status,
    top,
    filler,
    bottom,
    quilting,
    designedBy,
    createdBy,
    notes,
    file,
    localError,
    previewUrl,
    setName,
    setStatus,
    setTop,
    setFiller,
    setBottom,
    setQuilting,
    setDesignedBy,
    setCreatedBy,
    setNotes,
    setFile,
    handleSubmit,
  } = useAddQuiltDialog({ isOpen, onSubmit, quilt });

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <div className="w-full max-w-2xl overflow-hidden rounded-[28px] bg-white p-10 shadow-2xl">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              {mode === "edit" ? "Edit Quilt" : "Add Quilt"}
            </h2>
            <p className="mt-1 text-sm leading-5 text-slate-600">
              {mode === "edit"
                ? "Update quilt project details and optionally upload a new image."
                : "Add core project details and a quilt image."}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close dialog"
            className="text-slate-500 transition hover:text-slate-900"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-4">
          <div className="grid gap-2 sm:grid-cols-[160px_minmax(0,1fr)] items-center">
            <span className="text-sm font-semibold text-slate-700">
              Quilt Name
            </span>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
              placeholder="Project name"
            />
          </div>

          <div className="grid gap-2 sm:grid-cols-[160px_minmax(0,1fr)] items-center">
            <span className="text-sm font-semibold text-slate-700">Status</span>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="w-full rounded-2xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-slate-900">
                Quilt Construction
              </h3>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-2 text-sm text-slate-700">
                <span className="font-semibold">Top</span>
                <select
                  value={top}
                  onChange={(event) => setTop(event.target.value)}
                  className="w-full rounded-2xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
                >
                  {TOP_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-2 text-sm text-slate-700">
                <span className="font-semibold">Filler</span>
                <input
                  type="text"
                  value={filler}
                  onChange={(event) => setFiller(event.target.value)}
                  className="w-full rounded-2xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
                  placeholder="Filler description"
                />
              </label>
              <label className="grid gap-2 text-sm text-slate-700">
                <span className="font-semibold">Bottom</span>
                <input
                  type="text"
                  value={bottom}
                  onChange={(event) => setBottom(event.target.value)}
                  className="w-full rounded-2xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
                  placeholder="Bottom description"
                />
              </label>
              <label className="grid gap-2 text-sm text-slate-700">
                <span className="font-semibold">Quilting</span>
                <select
                  value={quilting}
                  onChange={(event) => setQuilting(event.target.value)}
                  className="w-full rounded-2xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
                >
                  {QUILTING_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-2 text-sm text-slate-700">
              <span className="font-semibold">Designed by</span>
              <input
                type="text"
                value={designedBy}
                onChange={(event) => setDesignedBy(event.target.value)}
                className="w-full rounded-2xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
                placeholder="Designer name"
              />
            </label>
            <label className="grid gap-2 text-sm text-slate-700">
              <span className="font-semibold">Created by</span>
              <input
                type="text"
                value={createdBy}
                onChange={(event) => setCreatedBy(event.target.value)}
                className="w-full rounded-2xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
                placeholder="Maker name"
              />
            </label>
          </div>

          <label className="grid gap-2 text-sm text-slate-700">
            <span className="font-semibold">Notes</span>
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              className="min-h-20 w-full rounded-2xl border border-slate-300 bg-white px-3 py-1 text-sm text-slate-900 outline-none focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
              placeholder="Project notes"
            />
          </label>

          <div className="grid gap-2 sm:grid-cols-[160px_minmax(0,1fr)] items-center">
            <span className="text-sm font-semibold text-slate-700">Image</span>
            <input
              type="file"
              accept="image/png,image/jpeg"
              onChange={(event) => setFile(event.target.files?.[0] || null)}
              className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none"
            />
          </div>

          {previewUrl && (
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-3">
              <p className="mb-2 text-sm font-semibold text-slate-700">
                Preview
              </p>
              <img
                src={previewUrl}
                alt="Quilt preview"
                className="max-h-30 w-full rounded-3xl object-contain"
              />
            </div>
          )}

          {(localError || error) && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {localError || error}
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-2 pt-1">
            <button
              type="button"
              className="rounded-2xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              onClick={onClose}
              disabled={uploading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-2xl bg-theme-blue px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#09537b] disabled:opacity-60"
              disabled={uploading}
            >
              {uploading ? "Saving..." : "Save Quilt"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddQuiltDialog;
