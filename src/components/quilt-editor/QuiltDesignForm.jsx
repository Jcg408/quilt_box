export default function QuiltDesignForm({
  values,
  onChange,
  onSubmit,
  onClose,
  isSaving,
  isValid,
  validationErrors,
  errorMessage,
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-theme-blue">
              Save Quilt Design
            </h2>
            <p className="text-sm text-slate-600">
              Enter a name and notes for your quilt design.
            </p>
          </div>
          <button
            type="button"
            className="text-slate-500 transition hover:text-slate-900"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        {errorMessage && (
          <div className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
            {errorMessage}
          </div>
        )}

        <div className="mt-6 space-y-4">
          <label className="block text-sm font-medium text-theme-blue">
            Design name
            <input
              type="text"
              value={values.name}
              onChange={(event) =>
                onChange({ ...values, name: event.target.value })
              }
              className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
            />
            {validationErrors.name && (
              <p className="mt-1 text-xs text-rose-600">
                {validationErrors.name}
              </p>
            )}
          </label>

          <label className="block text-sm font-medium text-theme-blue">
            Notes
            <textarea
              value={values.notes}
              onChange={(event) =>
                onChange({ ...values, notes: event.target.value })
              }
              rows={4}
              className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
            />
            {validationErrors.notes && (
              <p className="mt-1 text-xs text-rose-600">
                {validationErrors.notes}
              </p>
            )}
          </label>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="rounded-md bg-theme-blue px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0d4f7f] disabled:cursor-not-allowed disabled:bg-slate-300"
            onClick={() => onSubmit(values)}
            disabled={!isValid || isSaving}
          >
            {isSaving ? "Saving..." : "Save Quilt"}
          </button>
        </div>
      </div>
    </div>
  );
}
