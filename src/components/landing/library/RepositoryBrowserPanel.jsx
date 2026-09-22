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
  selectFolder,
  toggleFolder,
  deleteItemEntry,
  handleDownloadFile,
  handleRenameFile,
  handleMoveFile,
}) {
  const firstFile = fileRows[0];

  return (
    <div className="flex flex-row rounded-xl bg-slate-200">
      <div className="rounded-[14px] bg-white/20 p-4">
        <div className="space-y-1">
          {displayRoot ? (
            <RepositoryFolderRow
              folder={displayRoot}
              expandedFolderIds={expandedFolderIds}
              selectedEntryId={selectedEntryId}
              activeFolder={activeFolder}
              selectFolder={selectFolder}
              toggleFolder={toggleFolder}
            />
          ) : (
            <p className="text-slate-500">Loading...</p>
          )}
        </div>

        {fileRows.length > 0 && firstFile && (
          <RepositoryFileActionMenu
            firstFile={firstFile}
            fileMenuOpenId={fileMenuOpenId}
            setFileMenuOpenId={setFileMenuOpenId}
            deleteItemEntry={deleteItemEntry}
            handleDownloadFile={handleDownloadFile}
            handleRenameFile={handleRenameFile}
            handleMoveFile={handleMoveFile}
          />
        )}
      </div>

      <div className="hidden" aria-hidden="true" />
    </div>
  );
}

export default RepositoryBrowserPanel;
