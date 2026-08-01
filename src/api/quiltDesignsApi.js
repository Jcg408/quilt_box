import { fetchJson, fetchFormData } from "./apiClient.js";

const appendField = (formData, fieldKey, value, asJson = false) => {
  if (value === undefined) return;
  formData.append(
    `quilt_design[${fieldKey}]`,
    asJson ? JSON.stringify(value) : value,
  );
};

export const fetchQuiltDesigns = async () => {
  try {
    return await fetchJson("/quilt_designs", { method: "GET" });
  } catch (error) {
    console.error("Error fetching quilt designs:", error);
    throw error;
  }
};

export const createQuiltDesign = async (quiltDesign) => {
  try {
    const formData = new FormData();

    ["name", "status", "quilting", "notes"].forEach((field) =>
      appendField(formData, field, quiltDesign[field]),
    );

    appendField(formData, "designed_by", quiltDesign.designedBy);
    appendField(formData, "created_by", quiltDesign.createdBy);
    appendField(formData, "construction", quiltDesign.construction, true);
    appendField(formData, "metadata", quiltDesign.metadata || {}, true);

    if (quiltDesign.image) {
      formData.append(
        "quilt_design[image]",
        quiltDesign.image,
        quiltDesign.image.name || "quilt-design-image.png",
      );
    }

    return await fetchFormData("/quilt_designs", {
      method: "POST",
      body: formData,
    });
  } catch (error) {
    console.error("Error creating quilt design:", error);
    throw error;
  }
};

export const updateQuiltDesign = async (id, quiltDesign) => {
  try {
    const formData = new FormData();

    ["name", "status", "quilting", "notes"].forEach((field) =>
      appendField(formData, field, quiltDesign[field]),
    );

    appendField(formData, "designed_by", quiltDesign.designedBy);
    appendField(formData, "created_by", quiltDesign.createdBy);
    appendField(formData, "construction", quiltDesign.construction, true);
    appendField(formData, "metadata", quiltDesign.metadata || {}, true);

    if (quiltDesign.image) {
      formData.append(
        "quilt_design[image]",
        quiltDesign.image,
        quiltDesign.image.name || "quilt-design-image.png",
      );
    }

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
