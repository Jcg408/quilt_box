import { useCallback, useEffect, useState } from "react";
import { deleteDesign, fetchDesigns } from "../api/designsApi.js";

const createDownloadFilename = (name) => {
  const slug = (name || "quilt-design")
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return `${slug || "quilt-design"}.png`;
};

const downloadBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
};

export function useDesignGallery() {
  const [designs, setDesigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDesigns = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchDesigns();
      setDesigns(data);
    } catch (fetchError) {
      setError(fetchError.message || "Failed to load designs.");
    } finally {
      setLoading(false);
    }
  }, []);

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
  }, [loadDesigns]);

  const handleDeleteDesign = useCallback(
    async (designId) => {
      setError(null);

      try {
        await deleteDesign(designId);
        setDesigns((current) =>
          current.filter((design) => design.id !== designId),
        );
      } catch (deleteError) {
        setError(deleteError.message || "Failed to delete design.");
      }
    },
    [setDesigns],
  );

  const handleDownloadDesign = useCallback((design) => {
    setError(null);

    const downloadUrl =
      design?.thumbnail_download_url ||
      design?.thumbnail?.url ||
      design?.thumbnail_url;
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
  }, []);

  return {
    designs,
    loading,
    error,
    handleDeleteDesign,
    handleDownloadDesign,
    refreshDesigns: loadDesigns,
    clearError: () => setError(null),
  };
}
