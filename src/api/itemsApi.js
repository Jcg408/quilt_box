import { fetchFormData, fetchJson, fetchJsonList } from "./apiClient.js";

export const fetchItems = async () => {
  return fetchJsonList("/items", { method: "GET" });
};

const buildItemFormData = (payload) => {
  const formData = new FormData();

  if (payload instanceof FormData) {
    return payload;
  }

  Object.entries(payload || {}).forEach(([key, value]) => {
    if (value === undefined || value === null) {
      return;
    }

    if (key === "file") {
      formData.append("item[file]", value);
      return;
    }

    if (key === "metadata" && typeof value === "object") {
      formData.append("item[metadata]", JSON.stringify(value));
      return;
    }

    formData.append(`item[${key}]`, value);
  });

  return formData;
};

export const createItem = async (payload) => {
  return fetchFormData("/items", {
    method: "POST",
    body: buildItemFormData(payload),
  });
};

export const updateItem = async (itemId, payload) => {
  return fetchFormData(`/items/${itemId}`, {
    method: "PATCH",
    body: buildItemFormData(payload),
  });
};

export const deleteItem = async (itemId) => {
  return fetchJson(`/items/${itemId}`, { method: "DELETE" });
};
