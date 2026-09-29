import { useMemo, useState } from "react";
import { useReferenceMaterials } from "../../../hooks/useReferenceMaterials.js";
import { buildFolderOptions } from "../../../utils/referenceMaterials.js";
import RepositoryActionToolbar from "./RepositoryActionToolbar.jsx";
import RepositoryBrowserPanel from "./RepositoryBrowserPanel.jsx";
import RepositoryPageHeader from "./RepositoryPageHeader.jsx";

function ReferenceMaterials() {
  const {
    displayRoot,
    expandedFolderIds,
    fileMenuOpenId,
    folderMenuOpenId,
    uploadMenuOpen,
    createFolderMenuOpen,
    targetFolderId,
    createFolderTargetId,
    pendingUploadFile,
    fileRows,
    allowedFileTypes,
    setUploadMenuOpen,
    setCreateFolderMenuOpen,
    setFileMenuOpenId,
    setFolderMenuOpenId,
    setUploadTargetFolderId,
    setNewFolderTargetId,
    setPendingUploadFile,
    toggleFolder,
    handleCreateFolder,
    handleUploadFile,
    handleRenameFolder,
    handleMoveFolder,
    handleDeleteFolder,
    handleDownloadFile,
    handleRenameFile,
    handleMoveFile,
    deleteItemEntry,
    setSelectedFolderId,
  } = useReferenceMaterials();

  const [folderNameDraft, setFolderNameDraft] = useState("");

  const folderOptions = useMemo(() => {
    const mainOption = displayRoot
      ? [{ value: displayRoot.id, label: "Main" }]
      : [{ value: "", label: "Main" }];

    if (!displayRoot) return mainOption;

    const options = [...mainOption];

    (displayRoot.subfolders || []).forEach((folder) => {
      buildFolderOptions(folder, "Main", options);
    });

    return options;
  }, [displayRoot]);

  return (
    <div className="app">
      <main className="mx-auto my-16 max-w-screen-2xl px-8">
        <div className="flex flex-col mb-6 justify-end gap-4 w-150">
          <RepositoryPageHeader />

          <section className="rounded-xl bg-white p-8 shadow-2xl shadow-slate-200/60">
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
              setSelectedFolderId={setSelectedFolderId}
              pendingUploadFile={pendingUploadFile}
              setPendingUploadFile={setPendingUploadFile}
              allowedFileTypes={allowedFileTypes}
              handleCreateFolder={handleCreateFolder}
              handleUploadFile={handleUploadFile}
            />

            <RepositoryBrowserPanel
              displayRoot={displayRoot}
              expandedFolderIds={expandedFolderIds}
              fileRows={fileRows}
              fileMenuOpenId={fileMenuOpenId}
              setFileMenuOpenId={setFileMenuOpenId}
              folderMenuOpenId={folderMenuOpenId}
              setFolderMenuOpenId={setFolderMenuOpenId}
              toggleFolder={toggleFolder}
              deleteItemEntry={deleteItemEntry}
              handleRenameFolder={handleRenameFolder}
              handleMoveFolder={handleMoveFolder}
              handleDeleteFolder={handleDeleteFolder}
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
