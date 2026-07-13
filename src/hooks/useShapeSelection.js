import { useState } from "react";

export function useShapeSelection({ onSelectionCleared } = {}) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [transformingIds, setTransformingIds] = useState([]);

  const handleSelect = (id, e) => {
    // Multi-selection support: Shift or Cmd/Ctrl + click
    if (e && (e.evt.shiftKey || e.evt.metaKey || e.evt.ctrlKey)) {
      if (selectedIds.includes(id)) {
        // Deselect if already selected
        setSelectedIds(selectedIds.filter((selectedId) => selectedId !== id));
        setTransformingIds(transformingIds.filter((tId) => tId !== id));
      } else {
        // Add to selection
        setSelectedIds([...selectedIds, id]);
      }
    } else {
      // If clicking on an already-selected shape in a multi-selection, keep the selection
      // This allows dragging the entire group
      if (selectedIds.includes(id) && selectedIds.length > 1) {
        // Don't change selection - user is about to drag the group
        return;
      }

      // Single selection (replace current selection)
      setSelectedIds([id]);
      setTransformingIds([]); // Exit transform mode on new selection
    }
  };

  const handleDoubleClick = (id, e) => {
    // Double click enters transform mode
    // Support shift+double-click for multi-selection
    if (e && (e.evt.shiftKey || e.evt.metaKey || e.evt.ctrlKey)) {
      // Add to selection and transform
      if (!selectedIds.includes(id)) {
        const newSelection = [...selectedIds, id];
        setSelectedIds(newSelection);
        setTransformingIds(newSelection);
      } else {
        // Already selected, just enter transform mode for all
        setTransformingIds(selectedIds);
      }
    } else {
      // Single selection
      if (!transformingIds.includes(id)) {
        setTransformingIds([id]);
        setSelectedIds([id]);
      }
    }
  };

  const handleDeselect = (e) => {
    // Deselect when clicking on empty area
    const clickedOnEmpty = e.target === e.target.getStage();
    if (clickedOnEmpty) {
      setSelectedIds([]);
      setTransformingIds([]);
      onSelectionCleared?.();
    }
  };

  const selectAll = (shapes) => {
    setSelectedIds(shapes.map((s) => s.id));
  };

  const exitTransform = () => {
    setTransformingIds([]);
  };

  const enterTransform = () => {
    setTransformingIds(selectedIds);
  };

  const clearSelection = () => {
    setSelectedIds([]);
    setTransformingIds([]);
    onSelectionCleared?.();
  };

  return {
    selectedIds,
    transformingIds,
    handleSelect,
    handleDoubleClick,
    handleDeselect,
    selectAll,
    exitTransform,
    enterTransform,
    clearSelection,
    setSelectedIds,
    setTransformingIds,
  };
}
