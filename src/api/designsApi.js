/**
 * API Client for Quilt Block Designs
 */

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1";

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
    const response = await fetch(`${API_BASE_URL}/designs`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ design }),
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
    const response = await fetch(`${API_BASE_URL}/designs/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ design }),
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
 * Delete a design from the backend
 * @param {string} id - The design ID to delete
 * @returns {Promise<Object>} Success message
 * @throws {Error} If the request fails
 */
export const deleteDesign = async (id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/designs/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.error || `Failed to delete design: ${response.statusText}`,
      );
    }

    // DELETE typically returns 204 No Content
    return { message: "Design deleted successfully", id };
  } catch (error) {
    console.error(`Error deleting design ${id}:`, error);
    throw error;
  }
};
