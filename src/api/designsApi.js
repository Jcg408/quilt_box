const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1";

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
    const response = await fetch(`${API_BASE_URL}/designs`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.error || `Failed to fetch designs: ${response.statusText}`,
      );
    }
    const data = await response.json();
    return data;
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
    const response = await fetch(`${API_BASE_URL}/designs/${id}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.error || `Failed to fetch design: ${response.statusText}`,
      );
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error(`Error fetching design ${id}:`, error);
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

    const response = await fetch(`${API_BASE_URL}/designs`, {
      method: "POST",
      body: formData,
      credentials: "include",
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMessage =
        errorData.error ||
        (errorData.errors && typeof errorData.errors === "object"
          ? Object.entries(errorData.errors)
              .map(([field, messages]) => `${field}: ${messages.join(", ")}`)
              .join("; ")
          : `Failed to create design: ${response.statusText}`);
      throw new Error(errorMessage);
    }

    const data = await response.json();
    return data;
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

    const response = await fetch(`${API_BASE_URL}/designs/${id}`, {
      method: "PUT",
      body: formData,
      credentials: "include",
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMessage =
        errorData.error ||
        (errorData.errors && typeof errorData.errors === "object"
          ? Object.entries(errorData.errors)
              .map(([field, messages]) => `${field}: ${messages.join(", ")}`)
              .join("; ")
          : `Failed to update design: ${response.statusText}`);
      throw new Error(errorMessage);
    }

    const data = await response.json();
    return data;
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
    const response = await fetch(`${API_BASE_URL}/designs/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.error || `Failed to delete design: ${response.statusText}`,
      );
    }
  } catch (error) {
    console.error(`Error deleting design ${id}:`, error);
    throw error;
  }
};

export const fetchDesignImageBlob = async (design) => {
  const thumbnailUrl = design?.thumbnail?.url || design?.thumbnail_url;
  if (!thumbnailUrl) {
    throw new Error("No image available for download.");
  }

  const response = await fetch(thumbnailUrl, { credentials: "include" });
  if (!response.ok) {
    throw new Error("Failed to download image.");
  }

  return response.blob();
};
