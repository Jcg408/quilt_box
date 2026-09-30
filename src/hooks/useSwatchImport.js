import { useEffect, useState } from "react";
import { createItem, deleteItem, fetchItems } from "../api/itemsApi.js";

const normalizeSwatch = (item = {}) => ({
  ...item,
  id: item.id,
  name: item.name || "Untitled Fabric",
  description: item.description || "",
  metadata: item.metadata || {},
  image_url: item.url || item.image_url || null,
  download_url: item.url || item.download_url || null,
});

export function useSwatchImport(enabled = true) {
  const [swatches, setSwatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadSwatches = async () => {
    if (!enabled) return;

    setLoading(true);
    setError(null);

    try {
      const items = await fetchItems();
      const data = items
        .filter((item) => {
          const metadata = item?.metadata ?? {};
          const hasSwatchKind = metadata.kind === "swatch";
          const hasLegacySwatchMetadata =
            Array.isArray(metadata.tags) || Boolean(metadata.quantity) || Boolean(metadata.yardage);
          return item?.is_image === true && (hasSwatchKind || hasLegacySwatchMetadata);
        })
        .map((item) => normalizeSwatch(item));
      setSwatches(data);
    } catch (fetchError) {
      setError(fetchError.message || "Failed to load fabric swatches.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSwatches();
  }, [enabled]);

  const createSwatch = async (formData) => {
    setError(null);
    setLoading(true);

    try {
      const saved = normalizeSwatch(await createItem(formData));
      setSwatches((current) => [saved, ...current]);
      return saved;
    } catch (uploadError) {
      setError(uploadError.message || "Failed to upload fabric swatch.");
      throw uploadError;
    } finally {
      setLoading(false);
    }
  };

  const deleteSwatch = async (id) => {
    setError(null);
    setLoading(true);

    try {
      await deleteItem(id);
      setSwatches((current) => current.filter((swatch) => swatch.id !== id));
    } catch (deleteError) {
      setError(deleteError.message || "Failed to delete fabric swatch.");
      throw deleteError;
    } finally {
      setLoading(false);
    }
  };

  return {
    swatches,
    loading,
    error,
    createSwatch,
    deleteSwatch,
    refreshSwatches: loadSwatches,
    clearError: () => setError(null),
  };
}
