import { useCallback, useMemo, useState } from "react";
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

  const displayRoot = useMemo(() => {
    if (rootFolder) {
      return rootFolder;
    }

    return {
      id: "root",
      name: "Main",
      subfolders: [],
      items: [],
    };
  }, [rootFolder]);

  const activeFolder = useMemo(() => {
    if (selectedEntryId && displayRoot) {
      return findFolderById(displayRoot, selectedEntryId) || selectedFolder || null;
    }

    return selectedFolder || null;
  }, [displayRoot, selectedEntryId, selectedFolder]);

  const targetFolderId = uploadTargetFolderId || selectedFolderId || "";
  const createFolderTargetId = newFolderTargetId || selectedFolderId || "";

  const toggleFolder = useCallback((folderId) => {
    setExpandedFolderIds((current) => ({
      ...current,
      [folderId]: !(current[folderId] ?? true),
    }));
  }, []);

  const selectFolder = useCallback(
    (folderId) => {
      setSelectedEntryId(folderId);
      setSelectedFolderId(folderId);
      setExpandedFolderIds((current) => ({
        ...current,
        [folderId]: true,
      }));
    },
    [setSelectedFolderId],
  );

  const handleCreateFolder = useCallback(
    async (providedName) => {
      const nextName = (providedName ?? "").trim();
      if (!nextName) return;

      await createFolderEntry(
        nextName,
        newFolderTargetId || activeFolder?.id || selectedFolderId || null,
      );
      setNewFolderTargetId("");
      setCreateFolderMenuOpen(false);
    },
    [activeFolder?.id, createFolderEntry, newFolderTargetId, selectedFolderId],
  );

  const handleRenameFolder = useCallback(() => {
    if (!activeFolder) return;

    const nextName = window.prompt("Rename folder", activeFolder.name || "");
    if (!nextName || !nextName.trim()) return;

    void renameFolderEntry(activeFolder.id, nextName.trim());
  }, [activeFolder, renameFolderEntry]);

  const handleMoveFolder = useCallback(() => {
    if (!activeFolder) return;

    const targetId = window.prompt("Move folder to destination id", "");
    if (!targetId || !targetId.trim()) return;

    void moveFolderEntry(activeFolder.id, targetId.trim());
  }, [activeFolder, moveFolderEntry]);

  const handleDeleteFolder = useCallback(async () => {
    if (!activeFolder) return;

    if ((activeFolder.subfolders || []).length > 0 || (activeFolder.items || []).length > 0) {
      window.alert("This folder must be empty before it can be deleted.");
      return;
    }

    await deleteFolderEntry(activeFolder.id);
    setSelectedEntryId(null);
    setSelectedFolderId(null);
  }, [activeFolder, deleteFolderEntry, setSelectedFolderId]);

  const handleUploadFile = useCallback(async () => {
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
  }, [pendingUploadFile, selectedFolderId, uploadFile, uploadTargetFolderId]);

  const handleDownloadFile = useCallback((fileItem) => {
    if (!fileItem?.url) return;

    const anchor = document.createElement("a");
    anchor.href = fileItem.url;
    anchor.download = fileItem.file_name || fileItem.name || "download";
    anchor.rel = "noopener noreferrer";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  }, []);

  const handleRenameFile = useCallback(
    (fileItem) => {
      if (!fileItem) return;

      const nextName = window.prompt("Rename file", fileItem.name || "");
      if (!nextName || !nextName.trim()) return;

      void updateItemEntry(fileItem.id, { name: nextName.trim() });
    },
    [updateItemEntry],
  );

  const handleMoveFile = useCallback(
    (fileItem) => {
      if (!fileItem) return;

      const targetId = window.prompt("Move file to folder id", selectedFolderId || "");
      if (!targetId || !targetId.trim()) return;

      void moveItemEntry(fileItem.id, targetId.trim());
    },
    [moveItemEntry, selectedFolderId],
  );

  const fileRows = useMemo(
    () => activeFolder?.items || (rootFolder ? rootFolder.items : []),
    [activeFolder, rootFolder],
  );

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
