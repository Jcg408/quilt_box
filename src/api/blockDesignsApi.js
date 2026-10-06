import { fetchJson, fetchJsonList, fetchFormData } from "./apiClient.js";

const dataUrlToFile = async (dataUrl, filename = "thumbnail.png") => {
  if (!dataUrl || typeof dataUrl !== "string") return null;
  const [meta, base64] = dataUrl.split(",");
  if (!meta?.startsWith("data:") || !base64) return null;

  const mimeMatch = meta.match(/data:(.*?);base64/);
  const mimeType = mimeMatch ? mimeMatch[1] : "application/octet-stream";

  const response = await fetch(dataUrl);
  const blob = await response.blob();

  return new File([blob], filename, { type: mimeType });
};

const normalizeSnakeToCamel = (value) =>
  value.replace(/_([a-z])/g, (_, character) => character.toUpperCase());

const normalizeBlockDesignResponse = (value) => {
  if (Array.isArray(value)) {
    return value.map(normalizeBlockDesignResponse);
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, nestedValue]) => [
        normalizeSnakeToCamel(key),
        normalizeBlockDesignResponse(nestedValue),
      ]),
    );
  }

  return value;
};

const appendField = (formData, fieldKey, value, asJson = false) => {
  if (value === undefined) return;
  formData.append(`block_design[${fieldKey}]`, asJson ? JSON.stringify(value) : value);
};

const buildDesignFormData = async (design) => {
  const formData = new FormData();

  ["name", "description", "notes", "user_id", "project_id", "template_id"].forEach((field) =>
    appendField(formData, field, design[field]),
  );

  ["canvas_data", "settings", "metadata"].forEach((field) =>
    appendField(formData, field, design[field], true),
  );

  if (design.thumbnail) {
    if (design.thumbnail instanceof Blob || design.thumbnail instanceof File) {
      formData.append(
        "block_design[thumbnail]",
        design.thumbnail,
        design.thumbnail.name || "thumbnail.png",
      );
    } else if (typeof design.thumbnail === "string") {
      const thumbnailFile = await dataUrlToFile(design.thumbnail);
      if (thumbnailFile) {
        formData.append("block_design[thumbnail]", thumbnailFile);
      }
    }
  }

  return formData;
};

/**
 * Fetch all designs from the backend
 * @returns {Promise<Array>} Array of design objects
 * @throws {Error} If the request fails
 */
export const fetchBlockDesigns = async () => {
  try {
    const designs = await fetchJsonList("/block_designs", { method: "GET" });
    return normalizeBlockDesignResponse(designs);
  } catch (error) {
    console.error("Error fetching block designs:", error);
    throw error;
  }
};

/**
 * Fetch a single design by ID from the backend
 * @param {number} id - The design ID
 * @returns {Promise<Object>} Design object
 * @throws {Error} If the request fails
 */
export const fetchBlockDesign = async (id) => {
  try {
    const design = await fetchJson(`/block_designs/${id}`, { method: "GET" });
    return normalizeBlockDesignResponse(design);
  } catch (error) {
    console.error(`Error fetching block design ${id}:`, error);
    if (!error.errors && !error.details) {
      const wrappedError = new Error(`Failed to fetch block design: ${error.message}`);
      wrappedError.errors = error.errors || null;
      wrappedError.details = error.details || null;
      wrappedError.status = error.status;
      throw wrappedError;
    }
    throw error;
  }
};

/**
 * Create a new design in the backend
 * @param {Object} design - The design object to create
 * @param {string} design.name - Design name (required)
 * @param {string} design.description - Design description
 * @param {string} design.notes - Design notes
 * @param {Object} design.canvas_data - Canvas shapes data
 * @param {Object} design.settings - Canvas settings
 * @param {Object} design.metadata - Additional metadata
 * @returns {Promise<Object>} Created design object
 * @throws {Error} If the request fails
 */
export const createBlockDesign = async (designData) => {
  try {
    const formData = await buildDesignFormData(designData);

    const createdDesign = await fetchFormData("/block_designs", {
      method: "POST",
      body: formData,
    });
    return normalizeBlockDesignResponse(createdDesign);
  } catch (error) {
    console.error("Error creating block design:", error);
    throw error;
  }
};

/**
 * Update an existing design in the backend
 * @param {string} id - The design ID
 * @param {Object} design - The updated design object
 * @param {string} design.name - Design name
 * @param {string} design.description - Design description
 * @param {string} design.notes - Design notes
 * @param {Object} design.canvas_data - Canvas shapes data
 * @param {Object} design.settings - Canvas settings
 * @param {Object} design.metadata - Additional metadata
 * @returns {Promise<Object>} Updated design object
 * @throws {Error} If the request fails
 */
export const updateBlockDesign = async (id, designData) => {
  try {
    const formData = await buildDesignFormData(designData);

    const updatedDesign = await fetchFormData(`/block_designs/${id}`, {
      method: "PUT",
      body: formData,
    });
    return normalizeBlockDesignResponse(updatedDesign);
  } catch (error) {
    console.error(`Error updating block design ${id}:`, error);
    throw error;
  }
};

/**
 * Delete a design by ID in the backend
 * @param {string|number} id - The design ID
 * @returns {Promise<void>} Resolves when deletion succeeds
 * @throws {Error} If the request fails
 */
export const deleteBlockDesign = async (id) => {
  try {
    await fetchJson(`/block_designs/${id}`, { method: "DELETE" });
  } catch (error) {
    console.error(`Error deleting block design ${id}:`, error);
    throw error;
  }
};
