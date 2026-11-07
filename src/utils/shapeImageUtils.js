/**
 * Shape Image Utilities
 * Extract rendered shape images from Konva canvas for WYSIWYG export templates
 * Specialized handling for different shape types to ensure outline-only rendering
 */

/**
 * Extract the rendered image of a specific shape using the shape ref
 * Renders outline/stroke only, no fill - critical for quilting templates
 * @param {string} shapeId - ID of the shape to extract
 * @param {object} shapeRefsRef - Ref object containing mapping of shape IDs to Konva nodes
 * @returns {Promise<{imageUrl: string, width: number, height: number}>} Image data
 */
export async function extractShapeImage(shapeId, shapeRefsRef) {
  if (!shapeRefsRef || !shapeRefsRef.current) {
    throw new Error("Shape references not available");
  }

  const shapeNode = shapeRefsRef.current[shapeId];

  if (!shapeNode) {
    console.error('Shape not found in refs. Available shape IDs:', Object.keys(shapeRefsRef.current || {}));
    throw new Error(`Shape with ID ${shapeId} not found in shape references`);
  }

  // Get the layer the shape belongs to
  const layer = shapeNode.getLayer();
  if (!layer) {
    throw new Error("Shape layer not found");
  }

  // Get the bounding box in layer coordinates
  const boundingBox = shapeNode.getClientRect();

  if (!boundingBox || boundingBox.width <= 0 || boundingBox.height <= 0) {
    console.error('Invalid bounding box:', boundingBox);
    throw new Error("Invalid shape bounding box");
  }

  console.log('Shape extraction - bounding box:', boundingBox);

  // Add padding around the shape
  const padding = 8;

  const imageWidth = Math.ceil(boundingBox.width + padding * 2);
  const imageHeight = Math.ceil(boundingBox.height + padding * 2);

  console.log('Shape extraction - canvas size:', { imageWidth, imageHeight, padding });

  // Use layer's toDataURL to render the entire layer (keeps shape stroke)
  let layerDataUrl;
  try {
    layerDataUrl = layer.toDataURL();
    console.log('Layer rendered to data URL');
  } catch (error) {
    console.error('Failed to render layer:', error);
    throw new Error(`Could not render layer: ${error.message}`);
  }

  // Load the layer image and extract the shape region
  return new Promise((resolve, reject) => {
    const img = new Image();
    
    img.onload = () => {
      console.log('Layer image loaded:', { width: img.width, height: img.height });
      
      try {
        // Create canvas for the shape extraction
        const tempCanvas = document.createElement("canvas");
        tempCanvas.width = imageWidth;
        tempCanvas.height = imageHeight;

        const ctx = tempCanvas.getContext("2d");
        if (!ctx) {
          throw new Error("Could not get canvas context");
        }

        // Calculate source coordinates - ensure we don't go out of bounds
        const sourceX = Math.max(0, Math.floor(boundingBox.x - padding));
        const sourceY = Math.max(0, Math.floor(boundingBox.y - padding));

        console.log('Extracting region:', {
          sourceX,
          sourceY,
          width: imageWidth,
          height: imageHeight,
          imgWidth: img.width,
          imgHeight: img.height,
        });

        // Extract the region around the shape
        ctx.drawImage(
          img,
          sourceX,      // source x
          sourceY,      // source y
          imageWidth,   // source width
          imageHeight,  // source height
          0,            // dest x
          0,            // dest y
          imageWidth,   // dest width
          imageHeight   // dest height
        );

        const imageUrl = tempCanvas.toDataURL("image/png");
        console.log('Shape image extracted successfully');
        
        resolve({
          imageUrl,
          width: imageWidth,
          height: imageHeight,
        });
      } catch (error) {
        console.error('Error extracting shape image:', error);
        reject(error);
      }
    };

    img.onerror = () => {
      const errorMsg = "Could not load layer image for shape extraction";
      console.error(errorMsg);
      reject(new Error(errorMsg));
    };

    img.src = layerDataUrl;
  });
}

/**
 * Calculate seam allowance bounds around an image
 * @param {number} imageWidth - Width of the image in pixels
 * @param {number} imageHeight - Height of the image in pixels
 * @param {number} seamAllowancePixels - Seam allowance size in pixels
 * @returns {object} Bounds with minX, maxX, minY, maxY
 */
export function calculateImageSeamAllowanceBounds(
  imageWidth,
  imageHeight,
  seamAllowancePixels
) {
  return {
    // Sewing line is the actual image boundary
    sewingLine: {
      minX: 0,
      minY: 0,
      maxX: imageWidth,
      maxY: imageHeight,
    },
    // Cutting line extends seam allowance beyond sewing line
    cuttingLine: {
      minX: -seamAllowancePixels,
      minY: -seamAllowancePixels,
      maxX: imageWidth + seamAllowancePixels,
      maxY: imageHeight + seamAllowancePixels,
    },
  };
}
