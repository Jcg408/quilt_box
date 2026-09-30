function RepositoryActionPopover({
  actionType,
  itemLabel,
  itemName,
  folderOptions = [],
  draftValue,
  setDraftValue,
  onSubmit,
  onClose,
  deleteDisabled = false,
  deleteReason = "",
}) {
  const isRename = actionType === "rename";
  const isMove = actionType === "move";
  const isDelete = actionType === "delete";

  const submitDisabled = isRename ? !draftValue.trim() : false;

  return (
    <div className="absolute right-0 top-full z-30 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-3 shadow-xl">
      {isRename && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const nextValue = draftValue.trim();
            if (!nextValue) return;
            onSubmit(nextValue);
          }}
        >
          <div className="mb-2 text-sm font-medium text-slate-700">Rename {itemLabel}</div>
          <input
            type="text"
            value={draftValue}
            onChange={(event) => setDraftValue(event.target.value)}
            placeholder={itemName || "Name"}
            className="mb-3 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none"
          />

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitDisabled}
              className="flex-1 rounded-lg bg-slate-800 px-3 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              Save
            </button>
          </div>
        </form>
      )}

      {isMove && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const nextFolderId = draftValue || folderOptions[0]?.value || "";
            if (!nextFolderId) return;
            onSubmit(nextFolderId);
          }}
        >
          <div className="mb-2 text-sm font-medium text-slate-700">Move {itemLabel}</div>
          <select
            value={draftValue || folderOptions[0]?.value || ""}
            onChange={(event) => setDraftValue(event.target.value)}
            className="mb-3 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none"
          >
            {folderOptions.length === 0 ? (
              <option value="">No destinations available</option>
            ) : (
              folderOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))
            )}
          </select>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 rounded-lg bg-slate-800 px-3 py-2 text-sm font-medium text-white"
            >
              Move
            </button>
          </div>
        </form>
      )}

      {isDelete && (
        <div>
          <div className="mb-2 text-sm font-medium text-slate-700">Delete {itemLabel}</div>
          <p className="mb-3 text-sm text-slate-600">
            {deleteReason || `This will permanently delete ${itemName}.`}
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onSubmit}
              disabled={deleteDisabled}
              className="flex-1 rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-red-300"
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default RepositoryActionPopover;
