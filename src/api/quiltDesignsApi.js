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
    `quilt_design[${fieldKey}]`,
    asJson ? JSON.stringify(value) : value,
  );
};

const buildQuiltDesignFormData = async (design) => {
  const formData = new FormData();

  ["name", "notes"].forEach((field) =>
    appendField(formData, field, design[field]),
  );

  [
    "rows",
    "columns",
    "cell_size_inches",
    "binding_width_inches",
    "binding_fill_type",
    "binding_fill_value",
    "background_fill_type",
    "background_fill_value",
    "layout_matrix",
  ].forEach((field) => appendField(formData, field, design[field], true));

  if (design.thumbnail) {
    if (design.thumbnail instanceof Blob || design.thumbnail instanceof File) {
      formData.append(
        "quilt_design[thumbnail]",
        design.thumbnail,
        design.thumbnail.name || "thumbnail.png",
      );
    } else if (typeof design.thumbnail === "string") {
      const thumbnailFile = await dataUrlToFile(design.thumbnail);
      if (thumbnailFile) {
        formData.append("quilt_design[thumbnail]", thumbnailFile);
      }
    }
  }

  return formData;
};

export const fetchQuiltDesigns = async () => {
  try {
    return await fetchJson("/quilt_designs", { method: "GET" });
  } catch (error) {
    console.error("Error fetching quilt designs:", error);
    throw error;
  }
};

export const fetchQuiltDesign = async (id) => {
  try {
    return await fetchJson(`/quilt_designs/${id}`, { method: "GET" });
  } catch (error) {
    console.error(`Error fetching quilt design ${id}:`, error);
    throw error;
  }
};

export const createQuiltDesign = async (design) => {
  try {
    const formData = await buildQuiltDesignFormData(design);
    return await fetchFormData("/quilt_designs", {
      method: "POST",
      body: formData,
    });
  } catch (error) {
    console.error("Error creating quilt design:", error);
    throw error;
  }
};

export const updateQuiltDesign = async (id, design) => {
  try {
    const formData = await buildQuiltDesignFormData(design);
    return await fetchFormData(`/quilt_designs/${id}`, {
      method: "PUT",
      body: formData,
    });
  } catch (error) {
    console.error(`Error updating quilt design ${id}:`, error);
    throw error;
  }
};

export const deleteQuiltDesign = async (id) => {
  try {
    await fetchJson(`/quilt_designs/${id}`, { method: "DELETE" });
  } catch (error) {
    console.error(`Error deleting quilt design ${id}:`, error);
    throw error;
  }
};
