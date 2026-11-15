import { useEffect, useMemo, useState } from "react";
import {
  createFolder,
  deleteFolder,
  fetchFolder,
  fetchRootFolders,
  updateFolder,
} from "../api/foldersApi.js";
import { createItem, deleteItem, updateItem } from "../api/itemsApi.js";
import { useMessage } from "./useMessage";

const ALLOWED_FILE_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
  "text/plain",
  "application/msword",
];

const cleanFolder = (folder = {}) => ({
  ...folder,
  subfolders: (folder?.subfolders ?? []).filter(
    (child) => Boolean(child) && child.id !== folder?.id,
  ),
  items: folder?.items ?? [],
});

export function useReferenceRepository() {
  const [rootFolder, setRootFolder] = useState(null);
  const [selectedFolderId, setSelectedFolderId] = useState(null);
  const [loading, setLoading] = useState(false);
  const { setError } = useMessage();

  const selectedFolder = useMemo(() => {
    if (!rootFolder) return null;
    if (!selectedFolderId) return rootFolder;

    const findFolder = (node) => {
      if (node?.id === selectedFolderId) return node;

      for (const child of node?.subfolders ?? []) {
        const match = findFolder(child);
        if (match) return match;
      }

      return null;
    };

    return findFolder(rootFolder) ?? rootFolder;
  }, [rootFolder, selectedFolderId]);

  const folders = useMemo(() => selectedFolder?.subfolders ?? [], [selectedFolder]);
  const items = useMemo(() => selectedFolder?.items ?? [], [selectedFolder]);

  async function hydrateBranch(node, visited = new Set()) {
    if (!node?.id || visited.has(node.id)) return cleanFolder(node);

    visited.add(node.id);

    try {
      const data = await fetchFolder(node.id);
      const rawFolder = data?.folder ?? data ?? node;
      const folderData = cleanFolder(rawFolder);

      const subfolders = await Promise.all(
        (data?.subfolders ?? rawFolder?.subfolders ?? []).map((child) =>
          hydrateBranch(cleanFolder(child), new Set(visited)),
        ),
      );

      return {
        ...folderData,
        subfolders,
        items: data?.items ?? rawFolder?.items ?? folderData.items,
      };
    } catch {
      return cleanFolder(node);
    }
  }

  async function loadRepository() {
    setLoading(true);

    try {
      const data = await fetchRootFolders();
      const rootNode =
        data?.root ??
        data?.folder ??
        (Array.isArray(data?.folders) && data.folders.length > 0 ? data.folders[0] : null);

      if (!rootNode) {
        setRootFolder(null);
        return;
      }

      const normalizedRoot = cleanFolder(rootNode);
      const hydratedRoot = await hydrateBranch(normalizedRoot);

      setRootFolder(hydratedRoot);
    } catch (err) {
      setError(err?.message || "Unable to load reference files.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRepository();
  }, []);

  const createFolderEntry = async (name, parentId = null) => {
    const response = await createFolder({ name, parent_id: parentId });
    await loadRepository();
    return response;
  };

  const renameFolderEntry = async (folderId, name) => {
    const response = await updateFolder(folderId, { name });
    await loadRepository();
    return response;
  };

  const moveFolderEntry = async (folderId, parentId) => {
    const response = await updateFolder(folderId, { parent_id: parentId });
    await loadRepository();
    return response;
  };

  const deleteFolderEntry = async (folderId) => {
    await deleteFolder(folderId);
    if (selectedFolderId === folderId) setSelectedFolderId(null);
    await loadRepository();
  };

  const uploadFile = async ({ folderId, file, name }) => {
    if (!file) {
      throw new Error("Please choose a file to upload.");
    }

    const contentType = file.type || "application/octet-stream";
    if (!ALLOWED_FILE_TYPES.includes(contentType)) {
      throw new Error("Only JPEG, PNG, PDF, TXT, and DOC files are allowed.");
    }

    const response = await createItem({
      name: name || file.name,
      file,
      folder_id: folderId ?? null,
      metadata: { kind: "reference" },
    });

    await loadRepository();
    return response;
  };

  const updateItemEntry = async (itemId, updates) => {
    const response = await updateItem(itemId, updates);
    await loadRepository();
    return response;
  };

  const moveItemEntry = async (itemId, folderId) => {
    const response = await updateItem(itemId, { folder_id: folderId ?? null });
    await loadRepository();
    return response;
  };

  const deleteItemEntry = async (itemId) => {
    await deleteItem(itemId);
    await loadRepository();
  };

  return {
    rootFolder,
    selectedFolder,
    selectedFolderId,
    folders,
    items,
    loading,
    setSelectedFolderId,
    refreshRepository: loadRepository,
    createFolderEntry,
    renameFolderEntry,
    moveFolderEntry,
    deleteFolderEntry,
    uploadFile,
    updateItemEntry,
    moveItemEntry,
    deleteItemEntry,
    allowedFileTypes: ALLOWED_FILE_TYPES,
  };
}
