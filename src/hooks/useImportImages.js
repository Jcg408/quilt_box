import { useCallback, useEffect, useState } from "react";
import {
  createImportImage,
  deleteImportImage,
  fetchImportImages,
  updateImportImage,
} from "../api/importImagesApi.js";

export function useImportImages(enabled = true) {
  const [swatches, setSwatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadSwatches = useCallback(async () => {
    if (!enabled) return;

    setLoading(true);
    setError(null);

    try {
      const data = await fetchImportImages();
      setSwatches(data);
    } catch (fetchError) {
      setError(fetchError.message || "Failed to load fabric swatches.");
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadSwatches();
  }, [loadSwatches]);

  const createSwatch = useCallback(async (formData) => {
    setError(null);
    setLoading(true);

    try {
      const saved = await createImportImage(formData);
      setSwatches((current) => [saved, ...current]);
      return saved;
    } catch (uploadError) {
      setError(uploadError.message || "Failed to upload fabric swatch.");
      throw uploadError;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateSwatch = useCallback(async (id, formData) => {
    setError(null);
    setLoading(true);

    try {
      const updated = await updateImportImage(id, formData);
      setSwatches((current) =>
        current.map((swatch) => (swatch.id === id ? updated : swatch)),
      );
      return updated;
    } catch (updateError) {
      setError(updateError.message || "Failed to update fabric swatch.");
      throw updateError;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteSwatch = useCallback(async (id) => {
    setError(null);
    setLoading(true);

    try {
      await deleteImportImage(id);
      setSwatches((current) => current.filter((swatch) => swatch.id !== id));
    } catch (deleteError) {
      setError(deleteError.message || "Failed to delete fabric swatch.");
      throw deleteError;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    swatches,
    loading,
    error,
    createSwatch,
    updateSwatch,
    deleteSwatch,
    refreshSwatches: loadSwatches,
    clearError: () => setError(null),
  };
}
