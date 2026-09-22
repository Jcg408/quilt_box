import { useMemo, useState } from "react";
import { useReferenceMaterials } from "../../../hooks/useReferenceMaterials.js";
import { buildFolderOptions } from "../../../utils/referenceMaterials.js";
import RepositoryActionToolbar from "./RepositoryActionToolbar.jsx";
import RepositoryBrowserPanel from "./RepositoryBrowserPanel.jsx";
import RepositoryPageHeader from "./RepositoryPageHeader.jsx";
import RepositorySectionHeader from "./RepositorySectionHeader.jsx";

function ReferenceMaterials() {
  const {
    displayRoot,
    expandedFolderIds,
    selectedEntryId,
    fileMenuOpenId,
    uploadMenuOpen,
    createFolderMenuOpen,
    targetFolderId,
    createFolderTargetId,
    pendingUploadFile,
    fileRows,
    activeFolder,
    allowedFileTypes,
    setUploadMenuOpen,
    setCreateFolderMenuOpen,
    setFileMenuOpenId,
    setUploadTargetFolderId,
    setNewFolderTargetId,
    setPendingUploadFile,
    toggleFolder,
    selectFolder,
    handleCreateFolder,
    handleRenameFolder,
    handleMoveFolder,
    handleDeleteFolder,
    handleUploadFile,
    handleDownloadFile,
    handleRenameFile,
    handleMoveFile,
    deleteItemEntry,
  } = useReferenceMaterials();

  const [folderNameDraft, setFolderNameDraft] = useState("");

  const folderOptions = useMemo(() => {
    const options = [{ value: "", label: "Main" }];
    if (!displayRoot) return options;

    (displayRoot.subfolders || []).forEach((folder) => {
      buildFolderOptions(folder, "Main", options);
    });

    return options;
  }, [displayRoot]);

  const firstFile = fileRows[0];

  return (
    <div className="app">
      <main className="mx-auto my-16 max-w-screen-2xl px-8">
        <div className="flex flex-col mb-6 justify-end gap-4 w-150">
          <RepositoryPageHeader />

          <section className="rounded-xl bg-white p-8 shadow-2xl shadow-slate-200/60">
            <RepositorySectionHeader />
            <RepositoryActionToolbar
              createFolderMenuOpen={createFolderMenuOpen}
              setCreateFolderMenuOpen={setCreateFolderMenuOpen}
              uploadMenuOpen={uploadMenuOpen}
              setUploadMenuOpen={setUploadMenuOpen}
              folderOptions={folderOptions}
              createFolderTargetId={createFolderTargetId}
              setNewFolderTargetId={setNewFolderTargetId}
              folderNameDraft={folderNameDraft}
              setFolderNameDraft={setFolderNameDraft}
              targetFolderId={targetFolderId}
              setUploadTargetFolderId={setUploadTargetFolderId}
              pendingUploadFile={pendingUploadFile}
              setPendingUploadFile={setPendingUploadFile}
              allowedFileTypes={allowedFileTypes}
              handleCreateFolder={handleCreateFolder}
              handleUploadFile={handleUploadFile}
            />

            <RepositoryBrowserPanel
              displayRoot={displayRoot}
              expandedFolderIds={expandedFolderIds}
              selectedEntryId={selectedEntryId}
              activeFolder={activeFolder}
              fileRows={fileRows}
              fileMenuOpenId={fileMenuOpenId}
              setFileMenuOpenId={setFileMenuOpenId}
              selectFolder={selectFolder}
              toggleFolder={toggleFolder}
              deleteItemEntry={deleteItemEntry}
              handleDownloadFile={handleDownloadFile}
              handleRenameFile={handleRenameFile}
              handleMoveFile={handleMoveFile}
            />
          </section>
        </div>
      </main>
    </div>
  );
}

export default ReferenceMaterials;
