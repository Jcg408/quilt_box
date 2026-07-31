import { fetchJson } from "./apiClient.js";

export const fetchCustomShapes = async () => {
  try {
    return await fetchJson("/custom_shapes", { method: "GET" });
  } catch (error) {
    console.error("Error fetching custom shapes:", error);
    throw error;
  }
};

export const createCustomShape = async (shape) => {
  try {
    return await fetchJson("/custom_shapes", {
      method: "POST",
      body: JSON.stringify({ custom_shape: shape }),
    });
  } catch (error) {
    console.error("Error creating custom shape:", error);
    throw error;
  }
};

export const deleteCustomShape = async (id) => {
  try {
    await fetchJson(`/custom_shapes/${id}`, { method: "DELETE" });
  } catch (error) {
    console.error(`Error deleting custom shape ${id}:`, error);
    throw error;
  }
};
