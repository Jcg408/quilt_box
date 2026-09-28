import RepositoryFolderRow from "./RepositoryFolderRow.jsx";
import RepositoryFileActionMenu from "./RepositoryFileActionMenu.jsx";

function RepositoryBrowserPanel({
  displayRoot,
  expandedFolderIds,
  selectedEntryId,
  activeFolder,
  fileRows,
  fileMenuOpenId,
  setFileMenuOpenId,
  folderMenuOpenId,
  setFolderMenuOpenId,
  selectFolder,
  toggleFolder,
  deleteItemEntry,
  handleRenameFolder,
  handleMoveFolder,
  handleDeleteFolder,
  handleDownloadFile,
  handleRenameFile,
  handleMoveFile,
}) {
  return (
    <div className="flex w-fit sm:flex-row rounded-xl bg-slate-200 p-2">
      <div className="rounded-xl w-fit sm:w-full bg-white/20 p-2 sm:p-4">
        <div className="space-y-1">
          {displayRoot ? (
            <RepositoryFolderRow
              folder={displayRoot}
              expandedFolderIds={expandedFolderIds}
              selectedEntryId={selectedEntryId}
              activeFolder={activeFolder}
              selectFolder={selectFolder}
              toggleFolder={toggleFolder}
              fileMenuOpenId={fileMenuOpenId}
              setFileMenuOpenId={setFileMenuOpenId}
              folderMenuOpenId={folderMenuOpenId}
              setFolderMenuOpenId={setFolderMenuOpenId}
              deleteItemEntry={deleteItemEntry}
              handleRenameFolder={handleRenameFolder}
              handleMoveFolder={handleMoveFolder}
              handleDeleteFolder={handleDeleteFolder}
              handleDownloadFile={handleDownloadFile}
              handleRenameFile={handleRenameFile}
              handleMoveFile={handleMoveFile}
            />
          ) : (
            <p className="text-slate-500">Loading...</p>
          )}
        </div>
      </div>

      <div className="hidden" aria-hidden="true" />
    </div>
  );
}

export default RepositoryBrowserPanel;
