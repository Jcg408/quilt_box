import { useState } from "react";
import { useReferenceRepository } from "./useReferenceRepository.js";

export function resolveParentFolderId(selectedFolderId, fallbackFolderId, rootFolderId = null) {
  const usingLegacySignature = arguments.length >= 3;
  const resolvedRootId = usingLegacySignature
    ? (rootFolderId ?? fallbackFolderId ?? null)
    : (fallbackFolderId ?? null);

  if (selectedFolderId === "") {
    return resolvedRootId;
  }

  if (selectedFolderId == null) {
    return usingLegacySignature ? (fallbackFolderId ?? resolvedRootId) : resolvedRootId;
  }

  return selectedFolderId;
}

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

  const [expandedFolderIds, setExpandedFolderIds] = useState({});
  const [fileMenuOpenId, setFileMenuOpenId] = useState(null);
  const [folderMenuOpenId, setFolderMenuOpenId] = useState(null);
  const [uploadMenuOpen, setUploadMenuOpen] = useState(false);
  const [createFolderMenuOpen, setCreateFolderMenuOpen] = useState(false);
  const [newFolderTargetId, setNewFolderTargetId] = useState("");
  const [uploadTargetFolderId, setUploadTargetFolderId] = useState("");
  const [pendingUploadFile, setPendingUploadFile] = useState(null);

  const displayRoot = rootFolder;
  const rootFolderId = displayRoot?.id ?? null;

  const targetFolderId = resolveParentFolderId(uploadTargetFolderId, rootFolderId);
  const createFolderTargetId = resolveParentFolderId(newFolderTargetId, rootFolderId);

  const toggleFolder = (folderId) => {
    if (folderId === rootFolderId) {
      return;
    }

    setExpandedFolderIds((current) => ({
      ...current,
      [folderId]: !(current[folderId] ?? true),
    }));
  };

  async function handleCreateFolder(providedName) {
    const nextName = (providedName ?? "").trim();
    if (!nextName) return;

    const parentId = resolveParentFolderId(newFolderTargetId, rootFolderId);

    await createFolderEntry(nextName, parentId);
    setNewFolderTargetId("");
    setCreateFolderMenuOpen(false);
  }

  function handleRenameFolder(folder) {
    if (!folder || folder.id === rootFolderId) return;

    const nextName = window.prompt("Rename folder", folder.name || "");
    if (!nextName || !nextName.trim()) return;

    void renameFolderEntry(folder.id, nextName.trim());
  }

  function handleMoveFolder(folder) {
    if (!folder || folder.id === rootFolderId) return;

    const targetId = window.prompt("Move folder to destination id", "");
    if (!targetId || !targetId.trim()) return;

    void moveFolderEntry(folder.id, targetId.trim());
  }

  async function handleDeleteFolder(folder) {
    if (!folder || folder.id === rootFolderId) return;

    if ((folder.subfolders || []).length > 0 || (folder.items || []).length > 0) {
      window.alert("This folder must be empty before it can be deleted.");
      return;
    }

    await deleteFolderEntry(folder.id);
    if (selectedFolderId === folder.id) {
      setSelectedFolderId(null);
    }
  }

  async function handleUploadFile() {
    if (!pendingUploadFile) return;

    const destinationId = resolveParentFolderId(uploadTargetFolderId, rootFolderId);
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

  const fileRows = rootFolder?.items || [];

  return {
    displayRoot,
    expandedFolderIds,
    fileMenuOpenId,
    folderMenuOpenId,
    uploadMenuOpen,
    createFolderMenuOpen,
    uploadTargetFolderId,
    pendingUploadFile,
    targetFolderId,
    createFolderTargetId,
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
    handleRenameFolder,
    handleMoveFolder,
    handleDeleteFolder,
    handleUploadFile,
    handleDownloadFile,
    handleRenameFile,
    handleMoveFile,
    deleteItemEntry,
    setSelectedFolderId,
  };
}
