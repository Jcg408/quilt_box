import { useCallback, useEffect, useState } from "react";
import {
  createImportImage,
  fetchImportImages,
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

  return {
    swatches,
    loading,
    error,
    createSwatch,
    refreshSwatches: loadSwatches,
    clearError: () => setError(null),
  };
}
