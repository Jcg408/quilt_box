/**
 * Double-Stroke Export Visualization
 * Adds temporary stroke layers to shapes for PDF export
 * Sewing line: darker, solid, stroke width 2
 * Cutting line: lighter, dashed, stroke width 1
 */

import Konva from "konva";

const SEWING_STROKE_COLOR = "#1a1a1a"; // Very dark (almost black)
const CUTTING_STROKE_COLOR = "#999999"; // Medium gray
const SEWING_STROKE_WIDTH = 2;
const CUTTING_STROKE_WIDTH = 1;

/**
 * Create a double-stroke visualization group for export
 * Wraps the shape with two stroked versions: cutting line (outer) and sewing line (inner)
 * 
 * @param {object} shapeNode - The Konva shape node to wrap
 * @returns {object} Konva.Group containing the visualization (must be destroyed after use)
 */
export function createDoubleStrokeVisualization(shapeNode) {
  // Create a group to hold the visualization
  const group = new Konva.Group({
    x: shapeNode.x(),
    y: shapeNode.y(),
    rotation: shapeNode.rotation(),
    scaleX: shapeNode.scaleX(),
    scaleY: shapeNode.scaleY(),
  });

  // Clone the shape for the cutting line (lighter, dashed, thinner)
  const cuttingLineShape = cloneShapeNode(shapeNode, {
    stroke: CUTTING_STROKE_COLOR,
    strokeWidth: CUTTING_STROKE_WIDTH,
    dash: [4, 2], // Dashed pattern
    fill: "rgba(0,0,0,0)", // No fill
  });
  group.add(cuttingLineShape);

  // Clone the shape for the sewing line (darker, solid, thicker)
  const sewingLineShape = cloneShapeNode(shapeNode, {
    stroke: SEWING_STROKE_COLOR,
    strokeWidth: SEWING_STROKE_WIDTH,
    dash: [], // Solid
    fill: "rgba(0,0,0,0)", // No fill
  });
  group.add(sewingLineShape);

  return group;
}

/**
 * Clone a Konva shape node with specific stroke properties
 * Uses Konva's built-in clone method for safety
 * 
 * @param {object} originalShape - The Konva shape to clone
 * @param {object} strokeProps - Properties to override (stroke, strokeWidth, dash, fill)
 * @returns {object} Cloned Konva shape with applied properties
 */
function cloneShapeNode(originalShape, strokeProps) {
  try {
    // Use Konva's clone method which handles all shape types
    const clonedShape = originalShape.clone({
      x: 0,
      y: 0,
    });

    // Apply stroke properties
    clonedShape.stroke(strokeProps.stroke);
    clonedShape.strokeWidth(strokeProps.strokeWidth);
    clonedShape.dash(strokeProps.dash);
    clonedShape.fill(strokeProps.fill);

    return clonedShape;
  } catch (error) {
    console.error("Failed to clone shape:", error);
    throw error;
  }
}

/**
 * Temporarily add double-stroke visualization to a shape, extract image, then clean up
 * Uses a separate temporary layer to avoid contaminating the main layer
 * 
 * @param {object} shapeNode - The Konva shape node
 * @param {object} layer - The Konva layer containing the shape
 * @param {number} padding - Padding around the shape in pixels
 * @returns {Promise<{imageUrl: string, width: number, height: number}>} Image data
 */
export async function extractShapeImageWithDoubleStroke(shapeNode, layer, padding = 8) {
  // Get bounding box from the original shape
  const boundingBox = shapeNode.getClientRect();

  if (!boundingBox || boundingBox.width <= 0 || boundingBox.height <= 0) {
    console.error("Invalid bounding box:", boundingBox);
    throw new Error("Invalid shape bounding box");
  }

  // Create a separate temporary layer for rendering the visualization
  // This prevents contaminating the main layer with temporary shapes
  const stage = layer.getStage();
  if (!stage) {
    throw new Error("Shape layer not connected to a stage");
  }

  const tempLayer = new Konva.Layer();
  stage.add(tempLayer);

  try {
    // Create temporary visualization group
    const vizGroup = createDoubleStrokeVisualization(shapeNode);
    tempLayer.add(vizGroup);
    tempLayer.draw();

    // Render the temporary layer
    const layerDataUrl = tempLayer.toDataURL();

    // Load and extract the shape region
    return new Promise((resolve, reject) => {
      const img = new Image();

      img.onload = () => {
        try {
          const imageWidth = Math.ceil(boundingBox.width + padding * 2);
          const imageHeight = Math.ceil(boundingBox.height + padding * 2);

          const tempCanvas = document.createElement("canvas");
          tempCanvas.width = imageWidth;
          tempCanvas.height = imageHeight;

          const ctx = tempCanvas.getContext("2d");
          if (!ctx) {
            throw new Error("Could not get canvas context");
          }

          const sourceX = Math.max(0, Math.floor(boundingBox.x - padding));
          const sourceY = Math.max(0, Math.floor(boundingBox.y - padding));

          ctx.drawImage(
            img,
            sourceX,
            sourceY,
            imageWidth,
            imageHeight,
            0,
            0,
            imageWidth,
            imageHeight
          );

          const imageUrl = tempCanvas.toDataURL("image/png");
          resolve({
            imageUrl,
            width: imageWidth,
            height: imageHeight,
          });
        } catch (error) {
          reject(error);
        }
      };

      img.onerror = () => {
        reject(new Error("Could not load layer image for shape extraction"));
      };

      img.src = layerDataUrl;
    });
  } finally {
    // Always clean up the temporary layer
    tempLayer.destroy();
    stage.draw();
  }
}
