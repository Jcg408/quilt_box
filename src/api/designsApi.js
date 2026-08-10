import { fetchJson, fetchFormData } from "./apiClient.js";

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

const appendField = (formData, fieldKey, value, asJson = false) => {
  if (value === undefined) return;
  formData.append(
    `design[${fieldKey}]`,
    asJson ? JSON.stringify(value) : value,
  );
};

const buildDesignFormData = async (design) => {
  const formData = new FormData();

  [
    "name",
    "description",
    "notes",
    "user_id",
    "project_id",
    "template_id",
  ].forEach((field) => appendField(formData, field, design[field]));

  ["canvas_data", "settings", "metadata"].forEach((field) =>
    appendField(formData, field, design[field], true),
  );

  if (design.thumbnail) {
    if (design.thumbnail instanceof Blob || design.thumbnail instanceof File) {
      formData.append(
        "design[thumbnail]",
        design.thumbnail,
        design.thumbnail.name || "thumbnail.png",
      );
    } else if (typeof design.thumbnail === "string") {
      const thumbnailFile = await dataUrlToFile(design.thumbnail);
      if (thumbnailFile) {
        formData.append("design[thumbnail]", thumbnailFile);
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
export const fetchDesigns = async () => {
  try {
    return await fetchJson("/designs", { method: "GET" });
  } catch (error) {
    console.error("Error fetching designs:", error);
    throw error;
  }
};

/**
 * Fetch a single design by ID from the backend
 * @param {number} id - The design ID
 * @returns {Promise<Object>} Design object
 * @throws {Error} If the request fails
 */
export const fetchDesign = async (id) => {
  try {
    return await fetchJson(`/designs/${id}`, { method: "GET" });
  } catch (error) {
    console.error(`Error fetching design ${id}:`, error);
    if (!error.errors && !error.details) {
      const wrappedError = new Error(
        `Failed to fetch design: ${error.message}`,
      );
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
export const createDesign = async (design) => {
  try {
    const formData = await buildDesignFormData(design);

    return await fetchFormData("/designs", {
      method: "POST",
      body: formData,
    });
  } catch (error) {
    console.error("Error creating design:", error);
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
export const updateDesign = async (id, design) => {
  try {
    const formData = await buildDesignFormData(design);

    return await fetchFormData(`/designs/${id}`, {
      method: "PUT",
      body: formData,
    });
  } catch (error) {
    console.error(`Error updating design ${id}:`, error);
    throw error;
  }
};

/**
 * Delete a design by ID in the backend
 * @param {string|number} id - The design ID
 * @returns {Promise<void>} Resolves when deletion succeeds
 * @throws {Error} If the request fails
 */
export const deleteDesign = async (id) => {
  try {
    await fetchJson(`/designs/${id}`, { method: "DELETE" });
  } catch (error) {
    console.error(`Error deleting design ${id}:`, error);
    throw error;
  }
};
