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

const normalizeQuiltDesignResponse = (value) => {
  if (Array.isArray(value)) {
    return value.map(normalizeQuiltDesignResponse);
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, nestedValue]) => [
        normalizeSnakeToCamel(key),
        normalizeQuiltDesignResponse(nestedValue),
      ]),
    );
  }

  return value;
};

const appendField = (formData, fieldKey, value, asJson = false) => {
  if (value === undefined) return;
  formData.append(`quilt_design[${fieldKey}]`, asJson ? JSON.stringify(value) : value);
};

const buildQuiltDesignFormData = async (design) => {
  const formData = new FormData();

  ["name", "notes"].forEach((field) => appendField(formData, field, design[field]));

  const fieldDefinitions = [
    { field: "rows" },
    { field: "columns" },
    { field: "cellSizeInches", legacyField: "cell_size_inches" },
    { field: "bindingWidthInches", legacyField: "binding_width_inches" },
    { field: "bindingFillType", legacyField: "binding_fill_type" },
    { field: "bindingFillValue", legacyField: "binding_fill_value" },
    { field: "backgroundFillType", legacyField: "background_fill_type" },
    { field: "backgroundFillValue", legacyField: "background_fill_value" },
    { field: "layoutMatrix", legacyField: "layout_matrix" },
  ];

  fieldDefinitions.forEach(({ field, legacyField }) => {
    const value = design[field] ?? design[legacyField];
    appendField(formData, field, value, true);
  });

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
    const designs = await fetchJsonList("/quilt_designs", { method: "GET" });
    console.log('designs', designs)
    return normalizeQuiltDesignResponse(designs);
  } catch (error) {
    console.error("Error fetching quilt designs:", error);
    throw error;
  }
};

export const fetchQuiltDesign = async (id) => {
  try {
    const design = await fetchJson(`/quilt_designs/${id}`, { method: "GET" });
    return normalizeQuiltDesignResponse(design);
  } catch (error) {
    console.error(`Error fetching quilt design ${id}:`, error);
    throw error;
  }
};

export const createQuiltDesign = async (design) => {
  try {
    const formData = await buildQuiltDesignFormData(design);
    const savedDesign = await fetchFormData("/quilt_designs", {
      method: "POST",
      body: formData,
    });
    return normalizeQuiltDesignResponse(savedDesign);
  } catch (error) {
    console.error("Error creating quilt design:", error);
    throw error;
  }
};

export const updateQuiltDesign = async (id, design) => {
  try {
    const formData = await buildQuiltDesignFormData(design);

    const savedDesign = await fetchFormData(`/quilt_designs/${id}`, {
      method: "PUT",
      body: formData,
    });

    return normalizeQuiltDesignResponse(savedDesign);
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
