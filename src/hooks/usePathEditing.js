import { useEffect, useState } from "react";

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

  const enterPathMode = (newMode) => {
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
  };

  const togglePathEdit = () => {
    if (pathEditMode) {
      setPathEditMode(false);
      return;
    }

    setPathAddMode(false);
    enterPathMode("edit");
  };

  const toggleAddPath = () => {
    if (pathAddMode) {
      setPathAddMode(false);
      return;
    }

    setPathEditMode(false);
    enterPathMode("add");
  };

  const handleUndo = () => {
    undo();
    setPathEditMode(false);
    setPathAddMode(false);
  };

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
