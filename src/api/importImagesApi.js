import { fetchJson, fetchFormData } from "./apiClient.js";

export const fetchImportImages = async () => {
  return fetchJson("/import_images", { method: "GET" });
};

export const createImportImage = async (formData) => {
  return fetchFormData("/import_images", {
    method: "POST",
    body: formData,
  });
};

export const updateImportImage = async (id, formData) => {
  return fetchFormData(`/import_images/${id}`, {
    method: "PUT",
    body: formData,
  });
};

export const deleteImportImage = async (id) => {
  return fetchJson(`/import_images/${id}`, { method: "DELETE" });
};
