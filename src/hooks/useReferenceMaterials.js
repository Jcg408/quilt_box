import { useState } from "react";
import { useReferenceRepository } from "./useReferenceRepository.js";
import { findFolderById } from "../utils/referenceMaterials.js";

export function useReferenceMaterials() {
  const {
    rootFolder,
    selectedFolder,
    selectedFolderId,
    setSelectedFolderId,
    createFolderEntry,
    renameFolderEntry,
    deleteFolderEntry,
    moveFolderEntry,
    uploadFile,
    updateItemEntry,
    moveItemEntry,
    deleteItemEntry,
    allowedFileTypes,
  } = useReferenceRepository();

  const [expandedFolderIds, setExpandedFolderIds] = useState({ root: true, main: true });
  const [selectedEntryId, setSelectedEntryId] = useState(null);
  const [fileMenuOpenId, setFileMenuOpenId] = useState(null);
  const [uploadMenuOpen, setUploadMenuOpen] = useState(false);
  const [createFolderMenuOpen, setCreateFolderMenuOpen] = useState(false);
  const [newFolderTargetId, setNewFolderTargetId] = useState("");
  const [uploadTargetFolderId, setUploadTargetFolderId] = useState("");
  const [pendingUploadFile, setPendingUploadFile] = useState(null);

  const displayRoot = rootFolder ?? {
    id: "root",
    name: "Main",
    subfolders: [],
    items: [],
  };

  const activeFolder =
    selectedEntryId && displayRoot
      ? findFolderById(displayRoot, selectedEntryId) || selectedFolder || null
      : selectedFolder || null;

  const targetFolderId = uploadTargetFolderId || selectedFolderId || "";
  const createFolderTargetId = newFolderTargetId || selectedFolderId || "";

  const toggleFolder = (folderId) => {
    setExpandedFolderIds((current) => ({
      ...current,
      [folderId]: !(current[folderId] ?? true),
    }));
  };

  const selectFolder = (folderId) => {
    setSelectedEntryId(folderId);
    setSelectedFolderId(folderId);
    setExpandedFolderIds((current) => ({
      ...current,
      [folderId]: true,
    }));
  };

  async function handleCreateFolder(providedName) {
    const nextName = (providedName ?? "").trim();
    if (!nextName) return;

    await createFolderEntry(
      nextName,
      newFolderTargetId || activeFolder?.id || selectedFolderId || null,
    );
    setNewFolderTargetId("");
    setCreateFolderMenuOpen(false);
  }

  function handleRenameFolder() {
    if (!activeFolder) return;

    const nextName = window.prompt("Rename folder", activeFolder.name || "");
    if (!nextName || !nextName.trim()) return;

    void renameFolderEntry(activeFolder.id, nextName.trim());
  }

  function handleMoveFolder() {
    if (!activeFolder) return;

    const targetId = window.prompt("Move folder to destination id", "");
    if (!targetId || !targetId.trim()) return;

    void moveFolderEntry(activeFolder.id, targetId.trim());
  }

  async function handleDeleteFolder() {
    if (!activeFolder) return;

    if ((activeFolder.subfolders || []).length > 0 || (activeFolder.items || []).length > 0) {
      window.alert("This folder must be empty before it can be deleted.");
      return;
    }

    await deleteFolderEntry(activeFolder.id);
    setSelectedEntryId(null);
    setSelectedFolderId(null);
  }

  async function handleUploadFile() {
    if (!pendingUploadFile) return;

    const destinationId = uploadTargetFolderId || selectedFolderId || null;
    const nextName = pendingUploadFile.name.split(".")[0] || pendingUploadFile.name;

    await uploadFile({
      folderId: destinationId,
      file: pendingUploadFile,
      name: nextName,
    });

    setPendingUploadFile(null);
    setUploadMenuOpen(false);
    setUploadTargetFolderId("");
  }

  function handleDownloadFile(fileItem) {
    if (!fileItem?.url) return;

    const anchor = document.createElement("a");
    anchor.href = fileItem.url;
    anchor.download = fileItem.file_name || fileItem.name || "download";
    anchor.rel = "noopener noreferrer";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  }

  function handleRenameFile(fileItem) {
    if (!fileItem) return;

    const nextName = window.prompt("Rename file", fileItem.name || "");
    if (!nextName || !nextName.trim()) return;

    void updateItemEntry(fileItem.id, { name: nextName.trim() });
  }

  function handleMoveFile(fileItem) {
    if (!fileItem) return;

    const targetId = window.prompt("Move file to folder id", selectedFolderId || "");
    if (!targetId || !targetId.trim()) return;

    void moveItemEntry(fileItem.id, targetId.trim());
  }

  const fileRows = activeFolder?.items || rootFolder?.items || [];

  return {
    displayRoot,
    expandedFolderIds,
    selectedEntryId,
    fileMenuOpenId,
    uploadMenuOpen,
    createFolderMenuOpen,
    uploadTargetFolderId,
    pendingUploadFile,
    targetFolderId,
    createFolderTargetId,
    activeFolder,
    fileRows,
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
    setSelectedFolderId,
    setSelectedEntryId,
  };
}
