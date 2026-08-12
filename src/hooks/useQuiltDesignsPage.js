import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  createQuiltDesign,
  deleteQuiltDesign,
  fetchQuiltDesigns,
  updateQuiltDesign,
} from "../api/quiltDesignsApi.js";

export function useQuiltDesignsPage() {
  const navigate = useNavigate();
  const [quilts, setQuilts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingQuilt, setEditingQuilt] = useState(null);

  const loadQuiltDesigns = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchQuiltDesigns();
      setQuilts(data);
    } catch (loadError) {
      setError(loadError.message || "Failed to load quilt designs.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadQuiltDesigns();
  }, [loadQuiltDesigns]);

  const handleOpenDialog = useCallback(() => {
    setError(null);
    setEditingQuilt(null);
    setIsDialogOpen(true);
  }, []);

  const handleOpenEditDialog = useCallback((quilt) => {
    setError(null);
    setEditingQuilt(quilt);
    setIsDialogOpen(true);
  }, []);

  const handleCloseDialog = useCallback(() => {
    setIsDialogOpen(false);
    setEditingQuilt(null);
  }, []);

  const handleQuiltSubmit = useCallback(
    async (quiltData) => {
      setSaving(true);
      setError(null);

      try {
        if (editingQuilt) {
          const updated = await updateQuiltDesign(editingQuilt.id, {
            ...quiltData,
            designedBy: quiltData.designedBy,
            createdBy: quiltData.createdBy,
          });

          setQuilts((current) =>
            current.map((item) => (item.id === updated.id ? updated : item)),
          );
        } else {
          const saved = await createQuiltDesign({
            ...quiltData,
            designedBy: quiltData.designedBy,
            createdBy: quiltData.createdBy,
          });

          setQuilts((current) => [saved, ...current]);
        }

        setIsDialogOpen(false);
        setEditingQuilt(null);
      } catch (submitError) {
        setError(submitError.message || "Failed to save quilt design.");
      } finally {
        setSaving(false);
      }
    },
    [editingQuilt],
  );

  const handleDeleteQuilt = useCallback(async (quilt) => {
    if (!window.confirm("Delete this quilt design?")) {
      return;
    }

    setError(null);

    try {
      await deleteQuiltDesign(quilt.id);
      setQuilts((current) => current.filter((item) => item.id !== quilt.id));
    } catch (deleteError) {
      setError(deleteError.message || "Failed to delete quilt design.");
    }
  }, []);

  const navigateHome = useCallback(() => navigate("/"), [navigate]);
  const navigateEditor = useCallback(
    () => navigate("/block-editor"),
    [navigate],
  );

  return {
    quilts,
    loading,
    saving,
    error,
    isDialogOpen,
    editingQuilt,
    handleOpenDialog,
    handleOpenEditDialog,
    handleCloseDialog,
    handleQuiltSubmit,
    handleDeleteQuilt,
    navigateHome,
    navigateEditor,
  };
}
