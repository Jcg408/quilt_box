import { useEffect, useState } from "react";
import {
  deleteBlockDesign,
  fetchBlockDesigns,
  fetchBlockDesign,
  createBlockDesign,
} from "../api/blockDesignsApi.js";

const createDownloadFilename = (name) => {
  const slug = (name || "block-design")
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return `${slug || "block-design"}.png`;
};

export function useDesignGallery() {
  const [designs, setDesigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  async function loadDesigns() {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchBlockDesigns();
      setDesigns(data);
    } catch (fetchError) {
      setError(fetchError.message || "Failed to load block designs.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    const activeLoad = async () => {
      if (!active) return;
      await loadDesigns();
    };

    activeLoad();

    return () => {
      active = false;
    };
  }, []);

  async function handleDeleteDesign(designId) {
    setError(null);

    try {
      await deleteBlockDesign(designId);
      setDesigns((current) => current.filter((design) => design.id !== designId));
    } catch (deleteError) {
      setError(deleteError.message || "Failed to delete design.");
    }
  }

  async function handleDuplicateDesign(designId) {
    setError(null);

    try {
      // Fetch the original design
      const originalDesign = await fetchBlockDesign(designId);

      // Generate a unique name for the copy
      const generateUniqueName = (baseName, existingDesigns) => {
        let copyName = `${baseName} (Copy)`;
        let counter = 1;

        while (existingDesigns.some((d) => d.name === copyName)) {
          copyName = `${baseName} (Copy ${counter + 1})`;
          counter += 1;
        }

        return copyName;
      };

      const newName = generateUniqueName(originalDesign.name, designs);

      // Fetch the thumbnail as a blob if available
      let thumbnailFile = null;
      const thumbnailUrl = originalDesign.thumbnail?.url || originalDesign.thumbnailUrl || null;
      if (thumbnailUrl) {
        try {
          const response = await fetch(thumbnailUrl);
          if (response.ok) {
            const blob = await response.blob();
            thumbnailFile = new File([blob], "thumbnail.png", { type: blob.type });
          }
        } catch (error) {
          console.warn("Failed to fetch thumbnail for duplication:", error);
        }
      }

      // Create a copy with the original data (no description or notes)
      const duplicatedDesign = {
        name: newName,
        description: "",
        notes: "",
        canvas_data: originalDesign.canvasData,
        settings: originalDesign.settings,
        metadata: originalDesign.metadata,
        thumbnail: thumbnailFile,
      };

      // Create the new design
      const createdDesign = await createBlockDesign(duplicatedDesign);
      setDesigns((current) => [createdDesign, ...current]);
    } catch (duplicateError) {
      setError(duplicateError.message || "Failed to duplicate design.");
    }
  }

  function handleDownloadDesign(design) {
    setError(null);

    const downloadUrl = design?.thumbnailDownloadUrl || design?.thumbnail?.url || design?.thumbnailUrl || null;
    if (!downloadUrl) {
      setError("No image available for download.");
      return;
    }

    const filename = createDownloadFilename(design.name);
    const anchor = document.createElement("a");
    anchor.href = downloadUrl;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  }

  return {
    designs,
    loading,
    error,
    handleDeleteDesign,
    handleDuplicateDesign,
    handleDownloadDesign,
    refreshDesigns: loadDesigns,
    clearError: () => setError(null),
  };
}
