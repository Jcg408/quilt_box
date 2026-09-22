import downloadIcon from "../../../svgs/repository/downloadFile.svg";
import renameIcon from "../../../svgs/repository/rename.svg";
import moveIcon from "../../../svgs/repository/move.svg";
import deleteIcon from "../../../svgs/repository/delete.svg";

function RepositoryFileActionMenu({
  firstFile,
  fileMenuOpenId,
  setFileMenuOpenId,
  deleteItemEntry,
  handleDownloadFile,
  handleRenameFile,
  handleMoveFile,
}) {
  if (!firstFile) return null;

  return (
    <div className="relative mt-5 flex items-center gap-3 rounded-xl border border-slate-200 bg-white/60 px-3 py-2">
      <button
        type="button"
        aria-label={`File actions for ${firstFile.name}`}
        onClick={() =>
          setFileMenuOpenId((current) => (current === firstFile.id ? null : firstFile.id))
        }
        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-white"
      >
        <span className="text-lg text-slate-500">⋯</span>
      </button>

      <button type="button" className="flex items-center gap-3 text-left">
        <span className="text-[20px] text-slate-800">{firstFile.name}</span>
      </button>

      <div className="ml-auto text-sm text-slate-500">
        {firstFile.description || "No description"}
      </div>

      {fileMenuOpenId === firstFile.id && (
        <div className="absolute left-0 top-full z-20 mt-2 w-44 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                handleDownloadFile(firstFile);
                setFileMenuOpenId(null);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
            >
              <img src={downloadIcon} alt="Download" className="h-4 w-4" />
              Download
            </button>
            <button
              type="button"
              onClick={() => {
                handleRenameFile(firstFile);
                setFileMenuOpenId(null);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
            >
              <img src={renameIcon} alt="Rename" className="h-4 w-4" />
              Rename
            </button>
            <button
              type="button"
              onClick={() => {
                handleMoveFile(firstFile);
                setFileMenuOpenId(null);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
            >
              <img src={moveIcon} alt="Move" className="h-4 w-4" />
              Move
            </button>
            <div className="my-1 h-px bg-slate-200" />
            <button
              type="button"
              onClick={() => {
                void deleteItemEntry(firstFile.id);
                setFileMenuOpenId(null);
              }}
              className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-red-600 hover:bg-red-50"
            >
              <img src={deleteIcon} alt="Delete" className="h-4 w-4" />
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default RepositoryFileActionMenu;
