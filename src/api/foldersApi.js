import { fetchJson } from "./apiClient.js";

export const fetchRootFolders = async () => {
  return fetchJson("/folders", { method: "GET" });
};

export const fetchFolder = async (folderId) => {
  return fetchJson(`/folders/${folderId}`, { method: "GET" });
};

export const createFolder = async (payload) => {
  return fetchJson("/folders", {
    method: "POST",
    body: JSON.stringify({ folder: payload }),
  });
};

export const updateFolder = async (folderId, payload) => {
  return fetchJson(`/folders/${folderId}`, {
    method: "PATCH",
    body: JSON.stringify({ folder: payload }),
  });
};

export const deleteFolder = async (folderId) => {
  return fetchJson(`/folders/${folderId}`, { method: "DELETE" });
};
