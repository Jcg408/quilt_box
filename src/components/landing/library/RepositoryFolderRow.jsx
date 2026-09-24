import folderIcon from "../../../svgs/repository/folder.svg";
import chevronRightIcon from "../../../svgs/repository/chevronRight.svg";
import chevronLeftIcon from "../../../svgs/repository/chevronLeft.svg";

function RepositoryFolderRow({
  folder,
  depth = 0,
  expandedFolderIds,
  selectedEntryId,
  activeFolder,
  selectFolder,
  toggleFolder,
}) {
  const folderId = folder.id;
  const childFolders = (folder.subfolders || []).filter(
    (subfolder) => Boolean(subfolder) && subfolder.id !== folderId,
  );

  const hasChildren = childFolders.length > 0;
  const isExpanded = expandedFolderIds[folderId] ?? true;
  const isSelected = selectedEntryId === folderId || activeFolder?.id === folderId;
  const depthClass = `folder-row-depth-${Math.min(depth, 6)}`;

  return (
    <div key={folderId} className="space-y-1">
      <div
        className={`folder-row ${depthClass} flex items-center justify-between px-2 py-1 ${
          isSelected ? "bg-slate-200" : "bg-transparent"
        }`}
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
          <span>{childFolders.length + (folder.items?.length || 0)}</span>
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
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default RepositoryFolderRow;
