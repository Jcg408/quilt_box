import folderIcon from "../../../svgs/repository/folder.svg";
import chevronRightIcon from "../../../svgs/repository/chevronRight.svg";
import chevronLeftIcon from "../../../svgs/repository/chevronLeft.svg";
import downloadIcon from "../../../svgs/repository/downloadFile.svg";
import renameIcon from "../../../svgs/repository/rename.svg";
import moveIcon from "../../../svgs/repository/move.svg";
import deleteIcon from "../../../svgs/repository/delete.svg";
import fileIcon from "../../../svgs/repository/file.svg";
import RepositoryActionPopover from "./RepositoryActionPopover.jsx";
import useRepositoryFolderRowActions from "../../../hooks/useRepositoryFolderRowActions.js";

function RepositoryFolderRow({
  folder,
  depth = 0,
  rootFolderId = null,
  expandedFolderIds,
  toggleFolder,
  fileMenuOpenId,
  setFileMenuOpenId,
  folderMenuOpenId,
  setFolderMenuOpenId,
  deleteItemEntry,
  handleDownloadFile,
  handleRenameFile,
  handleMoveFile,
  handleRenameFolder,
  handleMoveFolder,
  handleDeleteFolder,
  folderOptions = [],
}) {
  const folderId = folder.id;
  const childFolders = (folder.subfolders || []).filter(
    (subfolder) => Boolean(subfolder) && subfolder.id !== folderId,
  );
  const folderItems = folder.items || [];
  const itemCount = folderItems.length;

  const {
    folderActionType,
    folderDraftValue,
    setFolderDraftValue,
    folderMoveTargetId,
    setFolderMoveTargetId,
    folderMoveOptions,
    fileActionState,
    fileDraftValue,
    setFileDraftValue,
    fileMoveTargetId,
    setFileMoveTargetId,
    openFolderAction,
    closeFolderAction,
    submitFolderAction,
    openFileAction,
    closeFileAction,
    submitFileAction,
  } = useRepositoryFolderRowActions({
    folder,
    rootFolderId,
    folderOptions,
    itemCount,
    handleRenameFolder,
    handleMoveFolder,
    handleDeleteFolder,
    deleteItemEntry,
    handleRenameFile,
    handleMoveFile,
  });

  const isRootFolder = folderId === rootFolderId;
  const hasChildren = childFolders.length > 0 || itemCount > 0;
  const isExpanded = expandedFolderIds[folderId] ?? true;
  const depthClass = `folder-row-depth-${Math.min(depth, 6)}`;
  const nestedIndent = depth * 18 + 10;

  const handleFolderSubmit = (actionType) => {
    submitFolderAction(actionType);
    setFolderMenuOpenId(null);
  };

  const handleFileSubmit = (item, actionType) => {
    submitFileAction(item, actionType);
    setFileMenuOpenId(null);
  };

  return (
    <div key={folderId} className="space-y-1">
      <div
        className={`folder-row ${depthClass} flex items-center justify-between bg-transparent px-2 py-1`}
        style={{ paddingLeft: `${Math.min(depth * 18 + 8, 80)}px` }}
      >
        <div className="sm:flex flex-1 items-center gap-2 text-left">
          <img src={folderIcon} alt="Folder" className="h-5 w-5" />
          <span className="text-base sm:text-lg font-medium text-slate-800">{folder.name}</span>
        </div>

        <div className="flex items-center gap-3 text-sm text-slate-500">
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

          {!isRootFolder && (
            <div className="relative">
              <button
                type="button"
                aria-label={`Folder actions for ${folder.name}`}
                onClick={() =>
                  setFolderMenuOpenId((current) => (current === folderId ? null : folderId))
                }
                className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-600"
              >
                <span className="text-lg leading-none">⋯</span>
              </button>

              {folderMenuOpenId === folderId && !folderActionType && (
                <div className="absolute right-0 top-full z-20 mt-2 w-44 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                  <div className="space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        openFolderAction("rename");
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <img src={renameIcon} alt="Rename" className="h-4 w-4" />
                      Rename
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        openFolderAction("move");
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
                        openFolderAction("delete");
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                    >
                      <img src={deleteIcon} alt="Delete" className="h-4 w-4" />
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFolderMenuOpenId(null);
                        closeFolderAction();
                      }}
                      className="mt-1 flex w-full items-center justify-center rounded-lg px-2 py-2 text-sm text-slate-500 hover:bg-slate-50"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}

              {folderActionType && folderMenuOpenId === folderId && (
                <RepositoryActionPopover
                  actionType={folderActionType}
                  itemLabel="folder"
                  itemName={folder.name}
                  folderOptions={folderMoveOptions}
                  draftValue={folderActionType === "rename" ? folderDraftValue : folderMoveTargetId}
                  setDraftValue={
                    folderActionType === "rename" ? setFolderDraftValue : setFolderMoveTargetId
                  }
                  onSubmit={() => {
                    handleFolderSubmit(folderActionType);
                  }}
                  onClose={() => {
                    closeFolderAction();
                    setFolderMenuOpenId(null);
                  }}
                  deleteDisabled={(folder.subfolders || []).length > 0 || itemCount > 0}
                  deleteReason={
                    (folder.subfolders || []).length > 0 || itemCount > 0
                      ? "This folder must be empty before it can be deleted."
                      : ""
                  }
                />
              )}
            </div>
          )}
        </div>
      </div>

      {hasChildren && isExpanded && (
        <div className="space-y-1">
          {childFolders.map((subfolder) => (
            <RepositoryFolderRow
              key={subfolder.id}
              folder={subfolder}
              depth={depth + 1}
              rootFolderId={rootFolderId}
              expandedFolderIds={expandedFolderIds}
              toggleFolder={toggleFolder}
              fileMenuOpenId={fileMenuOpenId}
              setFileMenuOpenId={setFileMenuOpenId}
              folderMenuOpenId={folderMenuOpenId}
              setFolderMenuOpenId={setFolderMenuOpenId}
              deleteItemEntry={deleteItemEntry}
              handleDownloadFile={handleDownloadFile}
              handleRenameFile={handleRenameFile}
              handleMoveFile={handleMoveFile}
              handleRenameFolder={handleRenameFolder}
              handleMoveFolder={handleMoveFolder}
              handleDeleteFolder={handleDeleteFolder}
              folderOptions={folderOptions}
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

              <div className="relative">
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

                {fileMenuOpenId === item.id && !fileActionState && (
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
                          openFileAction(item, "rename");
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                      >
                        <img src={renameIcon} alt="Rename" className="h-4 w-4" />
                        Rename
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          openFileAction(item, "move");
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
                          openFileAction(item, "delete");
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

                {fileActionState?.itemId === item.id && (
                  <RepositoryActionPopover
                    actionType={fileActionState.type}
                    itemLabel="file"
                    itemName={item.name}
                    folderOptions={folderOptions}
                    draftValue={
                      fileActionState.type === "rename" ? fileDraftValue : fileMoveTargetId
                    }
                    setDraftValue={
                      fileActionState.type === "rename" ? setFileDraftValue : setFileMoveTargetId
                    }
                    onSubmit={() => {
                      handleFileSubmit(item, fileActionState.type);
                    }}
                    onClose={() => {
                      closeFileAction();
                      setFileMenuOpenId(null);
                    }}
                    deleteDisabled={false}
                  />
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default RepositoryFolderRow;
