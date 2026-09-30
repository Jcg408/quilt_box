function RepositoryCreateFolderPopover({
  createFolderTargetId,
  folderOptions,
  setNewFolderTargetId,
  setSelectedFolderId,
  folderNameDraft,
  setFolderNameDraft,
  setCreateFolderMenuOpen,
  handleCreateFolder,
}) {
  return (
    <form
      className="absolute right-0 top-[calc(100%+10px)] z-20 w-72 rounded-xl border border-slate-200 bg-white p-3 shadow-xl"
      onSubmit={(event) => {
        event.preventDefault();
        const nextName = folderNameDraft.trim();
        if (!nextName) return;

        void handleCreateFolder(nextName);
        setFolderNameDraft("");
      }}
    >
      <div className="mb-2 text-sm font-medium text-slate-700">Create folder</div>
      <div className="mb-2 text-xs text-slate-500">Location</div>
      <select
        value={createFolderTargetId}
        onChange={(event) => {
          const nextFolderId = event.target.value;
          setNewFolderTargetId(nextFolderId);
          if (nextFolderId) {
            setSelectedFolderId(nextFolderId);
          }
        }}
        className="mb-3 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none"
      >
        {folderOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <input
        type="text"
        name="folder-name"
        value={folderNameDraft}
        placeholder="Folder name"
        onChange={(event) => setFolderNameDraft(event.target.value)}
        className="mb-3 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none"
      />

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => {
            setCreateFolderMenuOpen(false);
            setFolderNameDraft("");
            setNewFolderTargetId("");
          }}
          className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!folderNameDraft.trim()}
          className="flex-1 rounded-lg bg-slate-800 px-3 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          Create
        </button>
      </div>
    </form>
  );
}

export default RepositoryCreateFolderPopover;
