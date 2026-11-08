/**
 * Flip shapes horizontally
 * @param {Array} shapes - Array of shapes
 * @param {Array} selectedIds - IDs to flip
 * @returns {Array} New shapes array with flipped shapes
 */
export function flipShapesHorizontal(shapes, selectedIds) {
  return shapes.map((shape) => {
    if (selectedIds.includes(shape.id)) {
      return { ...shape, scaleX: shape.scaleX * -1 };
    }
    return shape;
  });
}

/**
 * Flip shapes vertically
 * @param {Array} shapes - Array of shapes
 * @param {Array} selectedIds - IDs to flip
 * @returns {Array} New shapes array with flipped shapes
 */
export function flipShapesVertical(shapes, selectedIds) {
  return shapes.map((shape) => {
    if (selectedIds.includes(shape.id)) {
      return { ...shape, scaleY: shape.scaleY * -1 };
    }
    return shape;
  });
}

/**
 * Move shapes to front (top layer)
 * @param {Array} shapes - Array of shapes
 * @param {Array} selectedIds - IDs to move
 * @returns {Array} New shapes array with reordered shapes
 */
export function bringToFront(shapes, selectedIds) {
  const selected = shapes.filter((s) => selectedIds.includes(s.id));
  const others = shapes.filter((s) => !selectedIds.includes(s.id));
  return [...others, ...selected];
}

/**
 * Move shapes to back (bottom layer)
 * @param {Array} shapes - Array of shapes
 * @param {Array} selectedIds - IDs to move
 * @returns {Array} New shapes array with reordered shapes
 */
export function sendToBack(shapes, selectedIds) {
  const selected = shapes.filter((s) => selectedIds.includes(s.id));
  const others = shapes.filter((s) => !selectedIds.includes(s.id));
  return [...selected, ...others];
}

/**
 * Move shapes forward one layer
 * @param {Array} shapes - Array of shapes
 * @param {Array} selectedIds - IDs to move
 * @returns {Array} New shapes array with reordered shapes
 */
export function bringForward(shapes, selectedIds) {
  const newShapes = [...shapes];
  // Move each selected shape up by one position if not already at top
  for (let i = newShapes.length - 2; i >= 0; i--) {
    if (selectedIds.includes(newShapes[i].id)) {
      // Swap with next shape if next shape is not also selected
      if (!selectedIds.includes(newShapes[i + 1].id)) {
        [newShapes[i], newShapes[i + 1]] = [newShapes[i + 1], newShapes[i]];
      }
    }
  }
  return newShapes;
}

/**
 * Move shapes backward one layer
 * @param {Array} shapes - Array of shapes
 * @param {Array} selectedIds - IDs to move
 * @returns {Array} New shapes array with reordered shapes
 */
export function sendBackward(shapes, selectedIds) {
  const newShapes = [...shapes];
  // Move each selected shape down by one position if not already at bottom
  for (let i = 1; i < newShapes.length; i++) {
    if (selectedIds.includes(newShapes[i].id)) {
      // Swap with previous shape if previous shape is not also selected
      if (!selectedIds.includes(newShapes[i - 1].id)) {
        [newShapes[i], newShapes[i - 1]] = [newShapes[i - 1], newShapes[i]];
      }
    }
  }
  return newShapes;
}

/**
 * Move shapes by delta
 * @param {Array} shapes - Array of shapes
 * @param {Array} selectedIds - IDs to move
 * @param {number} dx - Delta X in pixels
 * @param {number} dy - Delta Y in pixels
 * @returns {Array} New shapes array with moved shapes
 */
export function moveShapes(shapes, selectedIds, dx, dy) {
  return shapes.map((shape) => {
    if (selectedIds.includes(shape.id)) {
      return {
        ...shape,
        x: shape.x + dx,
        y: shape.y + dy,
      };
    }
    return shape;
  });
}
