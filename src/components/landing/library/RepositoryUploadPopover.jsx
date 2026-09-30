function RepositoryUploadPopover({
  targetFolderId,
  folderOptions,
  setUploadTargetFolderId,
  setSelectedFolderId,
  pendingUploadFile,
  setPendingUploadFile,
  allowedFileTypes,
  setUploadMenuOpen,
  handleUploadFile,
}) {
  return (
    <div className="absolute right-0 top-[calc(100%+10px)] z-20 w-72 rounded-xl border border-slate-200 bg-white p-3 shadow-xl">
      <div className="mb-2 text-sm font-medium text-slate-700">Upload to folder</div>
      <select
        value={targetFolderId}
        onChange={(event) => {
          const nextFolderId = event.target.value;
          setUploadTargetFolderId(nextFolderId);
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

      <label className="flex cursor-pointer items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-3 text-sm text-slate-700">
        {pendingUploadFile ? pendingUploadFile.name : "Choose file"}
        <input
          type="file"
          aria-label="Select upload file"
          accept={allowedFileTypes.join(",")}
          className="hidden"
          onChange={(event) => {
            const selected = event.target.files?.[0] || null;
            setPendingUploadFile(selected);
          }}
        />
      </label>

      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={() => {
            setUploadMenuOpen(false);
            setPendingUploadFile(null);
            setUploadTargetFolderId("");
          }}
          className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700"
        >
          Cancel
        </button>
        <button
          type="button"
          className="flex-1 rounded-lg bg-slate-800 px-3 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-slate-300"
          disabled={!pendingUploadFile}
          onClick={handleUploadFile}
        >
          Upload
        </button>
      </div>
    </div>
  );
}

export default RepositoryUploadPopover;
