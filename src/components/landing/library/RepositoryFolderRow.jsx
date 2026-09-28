import folderIcon from "../../../svgs/repository/folder.svg";
import chevronRightIcon from "../../../svgs/repository/chevronRight.svg";
import chevronLeftIcon from "../../../svgs/repository/chevronLeft.svg";
import downloadIcon from "../../../svgs/repository/downloadFile.svg";
import renameIcon from "../../../svgs/repository/rename.svg";
import moveIcon from "../../../svgs/repository/move.svg";
import deleteIcon from "../../../svgs/repository/delete.svg";
import fileIcon from "../../../svgs/repository/file.svg";

function RepositoryFolderRow({
  folder,
  depth = 0,
  expandedFolderIds,
  selectedEntryId,
  activeFolder,
  selectFolder,
  toggleFolder,
  fileMenuOpenId,
  setFileMenuOpenId,
  deleteItemEntry,
  handleDownloadFile,
  handleRenameFile,
  handleMoveFile,
}) {
  const folderId = folder.id;
  const childFolders = (folder.subfolders || []).filter(
    (subfolder) => Boolean(subfolder) && subfolder.id !== folderId,
  );
  const folderItems = folder.items || [];
  const itemCount = folderItems.length;

  const hasChildren = childFolders.length > 0 || itemCount > 0;
  const isExpanded = expandedFolderIds[folderId] ?? true;
  const isSelected = selectedEntryId === folderId || activeFolder?.id === folderId;
  const depthClass = `folder-row-depth-${Math.min(depth, 6)}`;
  const nestedIndent = depth * 18 + 10;

  return (
    <div key={folderId} className="space-y-1">
      <div
        className={`folder-row ${depthClass} flex items-center justify-between px-2 py-1 ${
          isSelected ? "bg-slate-200" : "bg-transparent"
        }`}
        style={{ paddingLeft: `${Math.min(depth * 18 + 8, 80)}px` }}
      >
        <button
          type="button"
          className="flex flex-1 items-center gap-3 text-left"
          onClick={() => selectFolder(folderId)}
        >
          <img src={folderIcon} alt="Folder" className="h-5 w-5" />
          <span className="text-[20px] font-medium text-slate-800">{folder.name}</span>
        </button>

        <div className="flex items-center gap-3 text-sm text-slate-500">
          <span>{childFolders.length + itemCount}</span>
          <button
            type="button"
            aria-label={
              hasChildren
                ? isExpanded
                  ? `Collapse ${folder.name}`
                  : `Expand ${folder.name}`
                : `Open ${folder.name}`
            }
            className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-600"
            onClick={() => {
              if (hasChildren) toggleFolder(folderId);
            }}
          >
            <img
              src={
                hasChildren ? (isExpanded ? chevronLeftIcon : chevronRightIcon) : chevronRightIcon
              }
              alt={hasChildren ? (isExpanded ? "Collapse" : "Expand") : "Open"}
              className="h-4 w-4"
            />
          </button>
        </div>
      </div>

      {hasChildren && isExpanded && (
        <div className="space-y-1">
          {childFolders.map((subfolder) => (
            <RepositoryFolderRow
              key={subfolder.id}
              folder={subfolder}
              depth={depth + 1}
              expandedFolderIds={expandedFolderIds}
              selectedEntryId={selectedEntryId}
              activeFolder={activeFolder}
              selectFolder={selectFolder}
              toggleFolder={toggleFolder}
              fileMenuOpenId={fileMenuOpenId}
              setFileMenuOpenId={setFileMenuOpenId}
              deleteItemEntry={deleteItemEntry}
              handleDownloadFile={handleDownloadFile}
              handleRenameFile={handleRenameFile}
              handleMoveFile={handleMoveFile}
            />
          ))}

          {folderItems.map((item) => (
            <div
              key={item.id || item.name}
              className="relative flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
              style={{ marginLeft: `${nestedIndent}px` }}
            >
              <span className="flex min-w-0 items-center gap-2 truncate">
                <img src={fileIcon} alt="File" className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.name}</span>
              </span>

              <div
                role="button"
                tabIndex={0}
                aria-label={`File actions for ${item.name}`}
                onClick={() =>
                  setFileMenuOpenId((current) => (current === item.id ? null : item.id))
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setFileMenuOpenId((current) => (current === item.id ? null : item.id));
                  }
                }}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white"
              >
                <span className="text-lg text-slate-500">⋯</span>
              </div>

              {fileMenuOpenId === item.id && (
                <div className="absolute right-0 top-full z-20 mt-2 w-44 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                  <div className="space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        handleDownloadFile(item);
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
                        handleRenameFile(item);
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
                        handleMoveFile(item);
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
                        void deleteItemEntry(item.id);
                        setFileMenuOpenId(null);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                    >
                      <img src={deleteIcon} alt="Delete" className="h-4 w-4" />
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setFileMenuOpenId(null)}
                      className="mt-1 flex w-full items-center justify-center rounded-lg px-2 py-2 text-sm text-slate-500 hover:bg-slate-50"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default RepositoryFolderRow;
