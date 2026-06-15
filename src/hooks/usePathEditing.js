import { useEffect, useState, useCallback } from "react";

export function usePathEditing({
  selectedIds,
  selectedShape,
  convertToPath,
  setSelectedIds,
  exitTransform,
  undo,
}) {
  const [pathEditMode, setPathEditMode] = useState(false);
  const [pathAddMode, setPathAddMode] = useState(false);

  const enterPathMode = useCallback(
    (newMode) => {
      if (selectedIds.length !== 1) return;

      const selected = selectedShape;
      if (!selected) return;

      const setModes = () => {
        setPathEditMode(newMode === "edit");
        setPathAddMode(newMode === "add");
      };

      if (selected.type !== "path") {
        convertToPath(selectedIds, setSelectedIds);
        setTimeout(() => setModes(), 0);
      } else {
        setModes();
      }

      exitTransform();
    },
    [selectedIds, selectedShape, convertToPath, setSelectedIds, exitTransform],
  );

  const togglePathEdit = useCallback(() => {
    if (pathEditMode) {
      setPathEditMode(false);
    } else {
      setPathAddMode(false);
      enterPathMode("edit");
    }
  }, [pathEditMode, enterPathMode]);

  const toggleAddPath = useCallback(() => {
    if (pathAddMode) {
      setPathAddMode(false);
    } else {
      setPathEditMode(false);
      enterPathMode("add");
    }
  }, [pathAddMode, enterPathMode]);

  const handleUndo = useCallback(() => {
    undo();
    setPathEditMode(false);
    setPathAddMode(false);
  }, [undo]);

  useEffect(() => {
    if (!selectedShape && (pathEditMode || pathAddMode)) {
      setPathEditMode(false);
      setPathAddMode(false);
    }

    if (selectedShape?.type !== "path" && (pathEditMode || pathAddMode)) {
      setPathEditMode(false);
      setPathAddMode(false);
    }
  }, [selectedShape, pathEditMode, pathAddMode]);

  return {
    pathEditMode,
    pathAddMode,
    togglePathEdit,
    toggleAddPath,
    handleUndo,
  };
}
