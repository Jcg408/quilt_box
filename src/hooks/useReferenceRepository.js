import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createFolder,
  deleteFolder,
  fetchFolder,
  fetchRootFolders,
  updateFolder,
} from "../api/foldersApi.js";
import { createItem, deleteItem, fetchItems, updateItem } from "../api/itemsApi.js";

const allowedFileTypes = [
  "image/jpeg",
  "image/png",
  "application/pdf",
  "text/plain",
  "application/msword",
];

const normalizeFolder = (folder = {}) => ({
  ...folder,
  subfolders: Array.isArray(folder.subfolders) ? folder.subfolders : [],
  items: Array.isArray(folder.items) ? folder.items : [],
});

export function useReferenceRepository() {
  const [rootFolder, setRootFolder] = useState(null);
  const [selectedFolderId, setSelectedFolderId] = useState(null);
  const [folders, setFolders] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const selectedFolder = useMemo(() => {
    if (!rootFolder) return null;

    const findFolder = (folder) => {
      if (folder.id === selectedFolderId) return folder;

      for (const child of folder.subfolders || []) {
        const match = findFolder(child);
        if (match) return match;
      }

      return null;
    };

    return findFolder(rootFolder);
  }, [rootFolder, selectedFolderId]);

  const hydrateFolderBranch = useCallback(async (folderNode, visited = new Set()) => {
    const folderId = folderNode?.id;
    if (!folderId) {
      return normalizeFolder(folderNode);
    }

    if (visited.has(folderId)) {
      return normalizeFolder(folderNode);
    }

    visited.add(folderId);

    try {
      const data = await fetchFolder(folderId);
      const folderData = normalizeFolder(data.folder || folderNode);
      const subfolders = await Promise.all(
        (Array.isArray(data.subfolders) ? data.subfolders : []).map((child) =>
          hydrateFolderBranch(child, new Set(visited)),
        ),
      );
      const folderItems = Array.isArray(data.items) ? data.items : folderData.items || [];

      return {
        ...folderData,
        subfolders,
        items: folderItems,
      };
    } catch {
      return normalizeFolder(folderNode);
    }
  }, []);

  const loadRootRepository = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchRootFolders();
      const folderList = Array.isArray(data.folders) ? data.folders : [];
      const looseItems = Array.isArray(data.items) ? data.items : [];
      const hydratedFolders = await Promise.all(
        folderList.map(async (folderNode) => hydrateFolderBranch(folderNode)),
      );

      const root = {
        id: "root",
        name: "Main",
        parent_id: null,
        subfolders: hydratedFolders,
        items: looseItems,
      };

      setRootFolder(root);
      setFolders(hydratedFolders);
      setItems(looseItems);
      setSelectedFolderId((currentId) => currentId || null);
    } catch (loadError) {
      setError(loadError.message || "Unable to load reference files.");
    } finally {
      setLoading(false);
    }
  }, [hydrateFolderBranch]);

  const loadFolderContents = useCallback(
    async (folderId) => {
      if (!folderId) {
        await loadRootRepository();
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const data = await fetchFolder(folderId);
        const folder = normalizeFolder(data.folder || {});
        const subfolders = Array.isArray(data.subfolders) ? data.subfolders : [];
        const folderItems = Array.isArray(data.items) ? data.items : [];

        setSelectedFolderId(folderId);
        setRootFolder((currentRoot) => {
          if (!currentRoot) return { ...folder, subfolders, items: folderItems };

          const replaceFolder = (node) => {
            if (node.id === folderId) {
              return { ...node, ...folder, subfolders, items: folderItems };
            }

            return {
              ...node,
              subfolders: (node.subfolders || []).map(replaceFolder),
            };
          };

          return replaceFolder(currentRoot);
        });
        setFolders(subfolders);
        setItems(folderItems);
      } catch (loadError) {
        setError(loadError.message || "Unable to load this folder.");
      } finally {
        setLoading(false);
      }
    },
    [loadRootRepository],
  );

  useEffect(() => {
    loadRootRepository();
  }, [loadRootRepository]);

  const refreshRepository = useCallback(async () => {
    if (selectedFolderId) {
      await loadFolderContents(selectedFolderId);
      return;
    }

    await loadRootRepository();
  }, [loadFolderContents, loadRootRepository, selectedFolderId]);

  const createFolderEntry = useCallback(
    async (name, parentId = null) => {
      const created = await createFolder({ name, parent_id: parentId });
      await refreshRepository();
      return created;
    },
    [refreshRepository],
  );

  const renameFolderEntry = useCallback(
    async (folderId, name) => {
      const updated = await updateFolder(folderId, { name });
      await refreshRepository();
      return updated;
    },
    [refreshRepository],
  );

  const moveFolderEntry = useCallback(
    async (folderId, parentId) => {
      const updated = await updateFolder(folderId, { parent_id: parentId });
      await refreshRepository();
      return updated;
    },
    [refreshRepository],
  );

  const deleteFolderEntry = useCallback(
    async (folderId) => {
      await deleteFolder(folderId);
      await refreshRepository();
    },
    [refreshRepository],
  );

  const uploadFile = useCallback(
    async ({ folderId, file, name }) => {
      if (!file) {
        throw new Error("Please choose a file to upload.");
      }

      const contentType = file.type || "application/octet-stream";
      if (!allowedFileTypes.includes(contentType)) {
        throw new Error("Only JPEG, PNG, PDF, TXT, and DOC files are allowed.");
      }

      const created = await createItem({
        name: name || file.name,
        file,
        folder_id: folderId || null,
      });

      await refreshRepository();
      return created;
    },
    [refreshRepository],
  );

  const updateItemEntry = useCallback(
    async (itemId, updates) => {
      const updated = await updateItem(itemId, updates);
      await refreshRepository();
      return updated;
    },
    [refreshRepository],
  );

  const moveItemEntry = useCallback(
    async (itemId, folderId) => {
      const updated = await updateItem(itemId, { folder_id: folderId || null });
      await refreshRepository();
      return updated;
    },
    [refreshRepository],
  );

  const deleteItemEntry = useCallback(
    async (itemId) => {
      await deleteItem(itemId);
      await refreshRepository();
    },
    [refreshRepository],
  );

  return {
    rootFolder,
    selectedFolder,
    selectedFolderId,
    folders,
    items,
    loading,
    error,
    setSelectedFolderId,
    loadRootRepository,
    loadFolderContents,
    refreshRepository,
    createFolderEntry,
    renameFolderEntry,
    moveFolderEntry,
    deleteFolderEntry,
    uploadFile,
    updateItemEntry,
    moveItemEntry,
    deleteItemEntry,
    allowedFileTypes,
  };
}
