/**
 * Save shapes to history
 * @param {Array} history - Current history array
 * @param {number} historyStep - Current step in history
 * @param {Array} newShapes - New shapes state to save
 * @returns {object} Object with newHistory array and newStep number
 */
export function saveToHistory(history, historyStep, newShapes) {
  const newHistory = history.slice(0, historyStep + 1);
  newHistory.push(newShapes);
  return {
    history: newHistory,
    step: newHistory.length - 1,
  };
}

/**
 * Undo to previous state
 * @param {Array} history - Current history array
 * @param {number} historyStep - Current step in history
 * @returns {object} Object with shapes array and newStep number, or null if can't undo
 */
export function undo(history, historyStep) {
  if (historyStep > 0) {
    const newStep = historyStep - 1;
    return {
      shapes: history[newStep],
      step: newStep,
    };
  }
  return null;
}

/**
 * Redo to next state
 * @param {Array} history - Current history array
 * @param {number} historyStep - Current step in history
 * @returns {object} Object with shapes array and newStep number, or null if can't redo
 */
export function redo(history, historyStep) {
  if (historyStep < history.length - 1) {
    const newStep = historyStep + 1;
    return {
      shapes: history[newStep],
      step: newStep,
    };
  }
  return null;
}

/**
 * Check if undo is available
 * @param {number} historyStep - Current step in history
 * @returns {boolean} True if undo is available
 */
export function canUndo(historyStep) {
  return historyStep > 0;
}

/**
 * Check if redo is available
 * @param {Array} history - Current history array
 * @param {number} historyStep - Current step in history
 * @returns {boolean} True if redo is available
 */
export function canRedo(history, historyStep) {
  return historyStep < history.length - 1;
}
