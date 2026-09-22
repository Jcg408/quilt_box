import createFolderIcon from "../../../svgs/repository/createFolder.svg";
import uploadIcon from "../../../svgs/repository/upload.svg";
import RepositoryCreateFolderPopover from "./RepositoryCreateFolderPopover.jsx";
import RepositoryUploadPopover from "./RepositoryUploadPopover.jsx";

function RepositoryActionToolbar({
  createFolderMenuOpen,
  setCreateFolderMenuOpen,
  uploadMenuOpen,
  setUploadMenuOpen,
  folderOptions,
  createFolderTargetId,
  setNewFolderTargetId,
  folderNameDraft,
  setFolderNameDraft,
  targetFolderId,
  setUploadTargetFolderId,
  pendingUploadFile,
  setPendingUploadFile,
  allowedFileTypes,
  handleCreateFolder,
  handleUploadFile,
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative">
        <button
          type="button"
          aria-label="Create folder"
          className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-300 bg-slate-100 text-slate-700 shadow-sm transition hover:bg-slate-50"
          onClick={() => setCreateFolderMenuOpen((current) => !current)}
        >
          <img src={createFolderIcon} alt="Create folder" className="h-6 w-6" />
        </button>

        {createFolderMenuOpen && (
          <RepositoryCreateFolderPopover
            createFolderTargetId={createFolderTargetId}
            folderOptions={folderOptions}
            setNewFolderTargetId={setNewFolderTargetId}
            folderNameDraft={folderNameDraft}
            setFolderNameDraft={setFolderNameDraft}
            setCreateFolderMenuOpen={setCreateFolderMenuOpen}
            handleCreateFolder={handleCreateFolder}
          />
        )}
      </div>

      <div className="relative">
        <button
          type="button"
          aria-label="Open upload menu"
          className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-300 bg-slate-100 text-slate-700 shadow-sm transition hover:bg-slate-50"
          onClick={() => setUploadMenuOpen((current) => !current)}
        >
          <img src={uploadIcon} alt="Upload file" className="h-6 w-6" />
        </button>

        {uploadMenuOpen && (
          <RepositoryUploadPopover
            targetFolderId={targetFolderId}
            folderOptions={folderOptions}
            setUploadTargetFolderId={setUploadTargetFolderId}
            pendingUploadFile={pendingUploadFile}
            setPendingUploadFile={setPendingUploadFile}
            allowedFileTypes={allowedFileTypes}
            setUploadMenuOpen={setUploadMenuOpen}
            handleUploadFile={handleUploadFile}
          />
        )}
      </div>
    </div>
  );
}

export default RepositoryActionToolbar;
