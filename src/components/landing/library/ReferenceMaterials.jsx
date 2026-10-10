import { useMemo, useState } from "react";
import { useReferenceMaterials } from "../../../hooks/useReferenceMaterials.js";
import { buildFolderOptions } from "../../../utils/referenceMaterials.js";
import FabricCalculatorSection from "../fabricCalculator/FabricCalculatorSection.jsx";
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
    if (!displayRoot) return [];

    const options = [{ value: displayRoot.id, label: "Main" }];

    (displayRoot.subfolders || []).forEach((folder) => {
      buildFolderOptions(folder, "Main", options);
    });

    return options;
  }, [displayRoot]);

  return (
    <div className="app">
      <main className="mx-auto my-16 max-w-screen-2xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-6">
          <RepositoryPageHeader />

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <section className="min-w-0 rounded-xl bg-white p-6 shadow-2xl shadow-slate-200/60">
              <div className="mb-4">
                <h2 className="mb-1 text-2xl font-semibold text-theme-blue">Fabric Calculator</h2>
                <p className="max-w-3xl text-sm leading-6 text-slate-700">
                  Calculate fabric requirements for blocks, bindings, and backings.
                </p>
              </div>
              <div className="min-w-0">
                <FabricCalculatorSection />
              </div>
            </section>

            <section className="min-w-0 rounded-xl bg-white p-8 shadow-2xl shadow-slate-200/60">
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
                folderOptions={folderOptions}
              />
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

export default ReferenceMaterials;
