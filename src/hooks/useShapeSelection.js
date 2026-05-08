import { useState } from "react";

export function useShapeSelection() {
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
      // Single selection (replace current selection)
      setSelectedIds([id]);
      setTransformingIds([]); // Exit transform mode on new selection
    }
  };

  const handleDoubleClick = (id) => {
    // Double click enters transform mode
    if (!transformingIds.includes(id)) {
      setTransformingIds([id]);
      setSelectedIds([id]);
    }
  };

  const handleDeselect = (e) => {
    // Deselect when clicking on empty area
    const clickedOnEmpty = e.target === e.target.getStage();
    if (clickedOnEmpty) {
      setSelectedIds([]);
      setTransformingIds([]);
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
