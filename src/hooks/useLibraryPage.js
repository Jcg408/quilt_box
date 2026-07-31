import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useImportImages } from "../hooks/useImportImages.js";
import {
  createQuiltDesign,
  fetchQuiltDesigns,
} from "../api/quiltDesignsApi.js";

const sections = [
  {
    value: "quilt-designs",
    label: "Quilt Designs",
    description: "Keep track of quilt progress and information",
  },
  {
    value: "fabric-calculator",
    label: "Fabric Calculator",
    description:
      "Calculate fabric requirements for blocks, bindings and backings",
  },
  {
    value: "fabric-swatches",
    label: "Fabric Samples",
    description: "Image files and descriptions",
  },
  {
    value: "reference-materials",
    label: "Reference Materials",
    description: "General quilting supplies and informational reference lists.",
  },
  {
    value: "how-to",
    label: "How To ...",
    description:
      "Instructional articles, videos, and quilting technique guides.",
  },
];

export function useLibraryPage() {
  const { section } = useParams();
  const navigate = useNavigate();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSwatch, setEditingSwatch] = useState(null);
  const [quilts, setQuilts] = useState([]);
  const [quiltsLoading, setQuiltsLoading] = useState(false);
  const [quiltsError, setQuiltsError] = useState(null);
  const [isQuiltDialogOpen, setIsQuiltDialogOpen] = useState(false);

  const selectedSection = useMemo(
    () => sections.find((item) => item.value === section) || sections[0],
    [section],
  );

  const {
    swatches,
    loading,
    error,
    createSwatch,
    updateSwatch,
    deleteSwatch,
    clearError,
  } = useImportImages(selectedSection.value === "fabric-swatches");

  const handleOpenDialog = useCallback(() => {
    clearError();
    setEditingSwatch(null);
    setIsDialogOpen(true);
  }, [clearError]);

  const handleOpenQuiltDialog = useCallback(() => {
    clearError();
    setIsQuiltDialogOpen(true);
  }, [clearError]);

  const loadQuiltDesigns = useCallback(async () => {
    setQuiltsLoading(true);
    setQuiltsError(null);

    try {
      const data = await fetchQuiltDesigns();
      setQuilts(data);
    } catch (loadError) {
      setQuiltsError(loadError.message || "Failed to load quilt designs.");
    } finally {
      setQuiltsLoading(false);
    }
  }, []);

  const handleEditSwatch = useCallback(
    (swatch) => {
      clearError();
      setEditingSwatch(swatch);
      setIsDialogOpen(true);
    },
    [clearError],
  );

  const handleCloseDialog = useCallback(() => {
    clearError();
    setEditingSwatch(null);
    setIsDialogOpen(false);
  }, [clearError]);

  const handleCloseQuiltDialog = useCallback(() => {
    clearError();
    setIsQuiltDialogOpen(false);
  }, [clearError]);

  const handleDialogSubmit = useCallback(
    async (formData) => {
      if (editingSwatch) {
        await updateSwatch(editingSwatch.id, formData);
      } else {
        await createSwatch(formData);
      }

      setEditingSwatch(null);
      setIsDialogOpen(false);
    },
    [createSwatch, editingSwatch, updateSwatch],
  );

  const handleQuiltSubmit = useCallback(async (quiltData) => {
    const saved = await createQuiltDesign({
      ...quiltData,
      designedBy: quiltData.designedBy,
      createdBy: quiltData.createdBy,
    });

    setQuilts((current) => [saved, ...current]);
    setIsQuiltDialogOpen(false);
  }, []);

  useEffect(() => {
    if (selectedSection.value === "quilt-designs") {
      loadQuiltDesigns();
    }
  }, [loadQuiltDesigns, selectedSection.value]);

  const handleDeleteSwatch = useCallback(
    async (swatchId) => {
      if (!window.confirm("Delete this fabric swatch?")) {
        return;
      }

      try {
        await deleteSwatch(swatchId);
      } catch {
        // Error is handled inside the hook.
      }
    },
    [deleteSwatch],
  );

  const navigateHome = useCallback(() => navigate("/"), [navigate]);
  const navigateEditor = useCallback(() => navigate("/editor"), [navigate]);

  return {
    selectedSection,
    swatches,
    loading,
    error,
    isDialogOpen,
    editingSwatch,
    quilts,
    quiltsLoading,
    quiltsError,
    isQuiltDialogOpen,
    handleOpenDialog,
    handleOpenQuiltDialog,
    handleEditSwatch,
    handleCloseDialog,
    handleCloseQuiltDialog,
    handleDialogSubmit,
    handleQuiltSubmit,
    handleDeleteSwatch,
    navigateHome,
    navigateEditor,
  };
}
