import { useState } from "react";
import { extractShapeImageWithDoubleStroke } from "../utils/shapeExportVisualization.js";
import { getShapeDimensions } from "../utils/shapeHelpers.js";
import { generateTemplatePDF, downloadPDF } from "../utils/pdfExportUtils.js";

export function useTemplateExport(shapeRefsRef) {
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState(null);

  const validateShape = (shape) => {
    if (!shape) {
      setError("No shape selected for export");
      return false;
    }
    if (!shape.id || shape.x === undefined || shape.y === undefined) {
      setError("Invalid shape geometry detected");
      return false;
    }
    return true;
  };

  const extractPreview = async (shape) => {
    try {
      if (!shapeRefsRef?.current) {
        throw new Error("Shape references not available");
      }
      const shapeNode = shapeRefsRef.current[shape.id];
      if (!shapeNode) {
        throw new Error(`Shape with ID ${shape.id} not found in shape references`);
      }
      const layer = shapeNode.getLayer();
      if (!layer) {
        throw new Error("Shape layer not found");
      }
      const imageData = await extractShapeImageWithDoubleStroke(shapeNode, layer);
      return imageData.imageUrl;
    } catch (err) {
      console.error("Preview extraction error:", err);
      throw err;
    }
  };

  const prepareTemplate = async (shape) => {
    try {
      if (!shapeRefsRef?.current) {
        throw new Error("Shape references not available for image extraction");
      }

      const shapeNode = shapeRefsRef.current[shape.id];
      if (!shapeNode) {
        throw new Error(`Shape with ID ${shape.id} not found in shape references`);
      }

      const layer = shapeNode.getLayer();
      if (!layer) {
        throw new Error("Shape layer not found");
      }

      // Extract image with double-stroke visualization (cutting + sewing lines)
      const imageData = await extractShapeImageWithDoubleStroke(shapeNode, layer);

      const dimensions = getShapeDimensions(shape);

      return {
        shape,
        imageData,
        dimensions,
      };
    } catch (err) {
      setError(`Error preparing template: ${err.message}`);
      return null;
    }
  };

  const exportToPDF = async (shape, filename = "quilting_template.pdf", options = {}) => {
    try {
      setError(null);
      setIsExporting(true);

      if (!validateShape(shape)) {
        setIsExporting(false);
        return false;
      }

      const template = await prepareTemplate(shape);
      if (!template) {
        setIsExporting(false);
        return false;
      }

      const { showDimensionLabels = true, showSeamAllowance = true } = options;

      const pdf = generateTemplatePDF([template], {
        showLabels: showDimensionLabels,
        showSeamAllowance,
        layoutMode: "allOnOne",
      });

      downloadPDF(pdf, filename);

      setIsExporting(false);
      return true;
    } catch (err) {
      setError(`Export failed: ${err.message}`);
      setIsExporting(false);
      return false;
    }
  };

  return {
    isExporting,
    error,
    exportToPDF,
    extractPreview,
  };
}
