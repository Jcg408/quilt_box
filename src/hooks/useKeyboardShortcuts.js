import { useEffect } from "react";
import { ARROW_KEY_STEP, ARROW_KEY_STEP_SHIFT } from "../utils/constants.js";

/**
 * Custom hook for keyboard shortcuts
 * @param {object} config - Configuration object with handlers
 * @param {Array} config.shapes - Current shapes array
 * @param {Array} config.selectedIds - Currently selected shape IDs
 * @param {Array} config.copiedShapes - Copied shapes
 * @param {boolean} config.pathEditMode - Whether in path edit mode (disables shape deletion)
 * @param {Function} config.onDelete - Delete handler
 * @param {Function} config.onCopy - Copy handler
 * @param {Function} config.onPaste - Paste handler
 * @param {Function} config.onUndo - Undo handler
 * @param {Function} config.onSelectAll - Select all handler
 * @param {Function} config.onEscape - Escape handler (exit transform)
 * @param {Function} config.onTransform - Transform handler (Cmd/Ctrl+T to enter transform)
 * @param {Function} config.onMove - Move handler (dx, dy)
 * @param {Function} config.onSpacebar - Spacebar handler (deselect)
 */
export function useKeyboardShortcuts(config) {
  const {
    shapes,
    selectedIds,
    copiedShapes,
    pathEditMode,
    onDelete,
    onCopy,
    onPaste,
    onFill,
    onUndo,
    onRedo,
    onSelectAll,
    onEscape,
    onTransform,
    onMove,
    onSpacebar,
  } = config;

  useEffect(() => {
    const handleKeyDown = (e) => {
      const target = e.target;
      const isInputField =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable;

      if (isInputField) {
        return;
      }

      // Delete or Backspace key - skip if in path edit mode (PathAnchorEditor handles it)
      if (
        (e.key === "Delete" || e.key === "Backspace") &&
        selectedIds.length > 0 &&
        !pathEditMode
      ) {
        e.preventDefault();
        onDelete();
      }

      // Copy: Cmd+C (Mac) or Ctrl+C (Windows/Linux)
      if ((e.metaKey || e.ctrlKey) && e.key === "c" && selectedIds.length > 0) {
        e.preventDefault();
        onCopy();
      }

      // Paste: Cmd+V (Mac) or Ctrl+V (Windows/Linux)
      if ((e.metaKey || e.ctrlKey) && e.key === "v" && copiedShapes.length > 0) {
        e.preventDefault();
        onPaste();
      }

      // Fill selected cells: Cmd+F (Mac) or Ctrl+F (Windows/Linux)
      if ((e.metaKey || e.ctrlKey) && e.key === "f") {
        e.preventDefault();
        onFill?.();
      }

      // Select All: Cmd+A (Mac) or Ctrl+A (Windows/Linux)
      if ((e.metaKey || e.ctrlKey) && e.key === "a") {
        e.preventDefault();
        onSelectAll();
      }

      // Undo: Cmd+Z (Mac) or Ctrl+Z (Windows/Linux)
      if ((e.metaKey || e.ctrlKey) && e.key === "z") {
        e.preventDefault();
        onUndo();
      }

      // Redo: Cmd+Shift+Z or Ctrl+Shift+Z
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === "Z") {
        e.preventDefault();
        onRedo?.();
      }

      // Escape: Exit transform mode (skip if in path edit mode - PathAnchorEditor handles it)
      if (e.key === "Escape" && !pathEditMode) {
        onEscape();
      }

      // Spacebar: Deselect blocks
      if (e.code === 'Space' && !pathEditMode) {
        e.preventDefault();
        onSpacebar?.();
      }

      // Transform: Cmd+Option+T (Mac) or Ctrl+Alt+T (Windows/Linux) - Enter transform mode for selected shapes
      if ((e.metaKey || e.ctrlKey) && e.altKey && e.code === "KeyT" && selectedIds.length > 0) {
        e.preventDefault();
        onTransform();
      }

      // Arrow keys to move selected shapes
      if (
        (e.key === "ArrowUp" ||
          e.key === "ArrowDown" ||
          e.key === "ArrowLeft" ||
          e.key === "ArrowRight") &&
        selectedIds.length > 0
      ) {
        e.preventDefault();

        // Move by 10px if Shift is held, otherwise 1px
        const step = e.shiftKey ? ARROW_KEY_STEP_SHIFT : ARROW_KEY_STEP;
        let dx = 0;
        let dy = 0;

        if (e.key === "ArrowUp") dy = -step;
        if (e.key === "ArrowDown") dy = step;
        if (e.key === "ArrowLeft") dx = -step;
        if (e.key === "ArrowRight") dx = step;

        onMove(dx, dy);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    shapes,
    selectedIds,
    pathEditMode,
    copiedShapes,
    onDelete,
    onCopy,
    onPaste,
    onFill,
    onSelectAll,
    onEscape,
    onTransform,
    onMove,
    onSpacebar,
  ]);
}
