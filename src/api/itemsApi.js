import { fetchJson, fetchFormData } from "./apiClient.js";

export const fetchItems = async () => {
  return fetchJson("/items", { method: "GET" });
};

export const createItem = async (payload) => {
  const formData = new FormData();

  Object.entries(payload).forEach(([key, value]) => {
    if (value === undefined || value === null) {
      return;
    }

    if (key === "file") {
      formData.append("item[file]", value);
      return;
    }

    formData.append(`item[${key}]`, value);
  });

  return fetchFormData("/items", {
    method: "POST",
    body: formData,
  });
};

export const updateItem = async (itemId, payload) => {
  const formData = new FormData();

  Object.entries(payload).forEach(([key, value]) => {
    if (value === undefined || value === null) {
      return;
    }

    if (key === "file") {
      formData.append("item[file]", value);
      return;
    }

    formData.append(`item[${key}]`, value);
  });

  return fetchFormData(`/items/${itemId}`, {
    method: "PATCH",
    body: formData,
  });
};

export const deleteItem = async (itemId) => {
  return fetchJson(`/items/${itemId}`, { method: "DELETE" });
};
