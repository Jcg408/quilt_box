import jsPDF from "jspdf";
import { PIXELS_PER_INCH } from "./constants.js";
import {
  extractShapeVertices,
  calculatePolygonOffset,
  isValidPolygon,
  getCircleParameters,
} from "./shapeGeometryUtils.js";

/**
 * PDF Export Utilities
 * Renders shape templates with sewing/cutting lines to PDF at 1:1 physical scale
 */

const PDF_MARGIN_INCHES = 1.0; // 1.0" margins
const PDF_MARGIN_POINTS = inchesToPoints(PDF_MARGIN_INCHES);
const PDF_MARGIN_PIXELS = PDF_MARGIN_INCHES * PIXELS_PER_INCH;

/**
 * Convert pixels to PDF points (1 point = 1/72 inch)
 * 1 inch = 72 points
 * @param {number} pixels - Value in pixels
 * @returns {number} Value in PDF points
 */
function pixelsToPoints(pixels) {
  const inches = pixels / PIXELS_PER_INCH;
  return inches * 72; // 72 points per inch
}

/**
 * Convert inches to PDF points
 * @param {number} inches - Value in inches
 * @returns {number} Value in PDF points
 */
function inchesToPoints(inches) {
  return inches * 72;
}

/**
 * Get PDF page size in points (for standard letter: 8.5" x 11")
 * @returns {object} {width, height} in points
 */
function getPDFPageSize() {
  // Letter: 8.5" x 11"
  return {
    width: inchesToPoints(8.5),
    height: inchesToPoints(11),
  };
}

/**
 * Render a single rectangle template to PDF
 * @param {object} pdf - jsPDF instance
 * @param {number} xPos - X position in points
 * @param {number} yPos - Y position in points
 * @param {object} seamAllowanceData - Seam allowance geometry
 * @param {object} dimensions - Shape dimensions in inches
 * @param {boolean} showLabels - Whether to show dimension labels
 */
function renderRectangleTemplate(pdf, xPos, yPos, seamAllowanceData, dimensions, showLabels = true) {
  const sewing = seamAllowanceData.sewingLine;
  const cutting = seamAllowanceData.cuttingLine;

  // Convert to points for PDF
  const sewingLeft = xPos + pixelsToPoints(sewing.minX);
  const sewingTop = yPos + pixelsToPoints(sewing.minY);
  const sewingWidth = pixelsToPoints(sewing.maxX - sewing.minX);
  const sewingHeight = pixelsToPoints(sewing.maxY - sewing.minY);

  const cuttingLeft = xPos + pixelsToPoints(cutting.minX);
  const cuttingTop = yPos + pixelsToPoints(cutting.minY);
  const cuttingWidth = pixelsToPoints(cutting.maxX - cutting.minX);
  const cuttingHeight = pixelsToPoints(cutting.maxY - cutting.minY);

  // Draw sewing line (blue, thin)
  pdf.setDrawColor(0, 102, 204); // Blue
  pdf.setLineWidth(0.5);
  pdf.rect(sewingLeft, sewingTop, sewingWidth, sewingHeight);

  // Draw cutting line (red, slightly thicker)
  pdf.setDrawColor(204, 0, 0); // Red
  pdf.setLineWidth(1);
  pdf.rect(cuttingLeft, cuttingTop, cuttingWidth, cuttingHeight);

  // Add dimension labels if requested
  if (showLabels && dimensions) {
    pdf.setFontSize(10);
    pdf.setTextColor(0, 0, 0);

    const widthLabel = dimensions.width?.toFixed(2) + '"' || '';
    const heightLabel = dimensions.height?.toFixed(2) + '"' || '';

    if (widthLabel) {
      // Width label below sewing line
      const centerX = sewingLeft + sewingWidth / 2;
      const labelY = sewingTop + sewingHeight + inchesToPoints(0.15);
      pdf.text(widthLabel, centerX, labelY, { align: "center" });
    }

    if (heightLabel) {
      // Height label to the right of sewing line
      const labelX = sewingLeft + sewingWidth + inchesToPoints(0.15);
      const centerY = sewingTop + sewingHeight / 2;
      pdf.text(heightLabel, labelX, centerY, { align: "left" });
    }
  }
}

/**
 * Render a single circle template to PDF
 * @param {object} pdf - jsPDF instance
 * @param {number} xPos - X position in points
 * @param {number} yPos - Y position in points
 * @param {object} seamAllowanceData - Seam allowance geometry
 * @param {object} dimensions - Shape dimensions in inches
 * @param {boolean} showLabels - Whether to show dimension labels
 */
function renderCircleTemplate(pdf, xPos, yPos, seamAllowanceData, dimensions, showLabels = true) {
  const sewing = seamAllowanceData.sewingLine;
  const cutting = seamAllowanceData.cuttingLine;

  // Convert to points
  const centerX = xPos + pixelsToPoints(sewing.cx);
  const centerY = yPos + pixelsToPoints(sewing.cy);
  const sewingRadius = pixelsToPoints(sewing.radius);
  const cuttingRadius = pixelsToPoints(cutting.radius);

  // Draw sewing circle (blue, thin)
  pdf.setDrawColor(0, 102, 204); // Blue
  pdf.setLineWidth(0.5);
  pdf.circle(centerX, centerY, sewingRadius, "S");

  // Draw cutting circle (red, slightly thicker)
  pdf.setDrawColor(204, 0, 0); // Red
  pdf.setLineWidth(1);
  pdf.circle(centerX, centerY, cuttingRadius, "S");

  // Add radius label if requested
  if (showLabels && dimensions) {
    pdf.setFontSize(10);
    pdf.setTextColor(0, 0, 0);

    const radiusLabel = dimensions.radius?.toFixed(2) + '"' || '';
    if (radiusLabel) {
      // Label to the right of circle
      const labelX = centerX + cuttingRadius + inchesToPoints(0.1);
      pdf.text(radiusLabel, labelX, centerY);
    }
  }
}

/**
 * Render a single polygon template to PDF
 * @param {object} pdf - jsPDF instance
 * @param {number} xPos - X position in points
 * @param {number} yPos - Y position in points
 * @param {object} seamAllowanceData - Seam allowance geometry
 * @param {object} dimensions - Shape dimensions in inches
 * @param {boolean} showLabels - Whether to show dimension labels
 */
function renderPolygonTemplate(pdf, xPos, yPos, seamAllowanceData, dimensions, showLabels = true) {
  const sewing = seamAllowanceData.sewingLine;
  const cutting = seamAllowanceData.cuttingLine;

  // Draw sewing polygon (blue, thin)
  pdf.setDrawColor(0, 102, 204); // Blue
  pdf.setLineWidth(0.5);
  drawPolygonPath(pdf, xPos, yPos, sewing.vertices);
  pdf.stroke();

  // Draw cutting polygon (red, slightly thicker)
  pdf.setDrawColor(204, 0, 0); // Red
  pdf.setLineWidth(1);
  drawPolygonPath(pdf, xPos, yPos, cutting.vertices);
  pdf.stroke();

  // Add dimension label if requested
  if (showLabels && dimensions) {
    pdf.setFontSize(10);
    pdf.setTextColor(0, 0, 0);

    let label = "";
    if (dimensions.sideLength) {
      label = dimensions.sideLength.toFixed(2) + '" side';
    } else if (dimensions.radius) {
      label = dimensions.radius.toFixed(2) + '" radius';
    }

    if (label && sewing.vertices && sewing.vertices.length > 0) {
      // Place label near first vertex
      const vertex = sewing.vertices[0];
      const labelX = xPos + pixelsToPoints(vertex.x) + inchesToPoints(0.1);
      const labelY = yPos + pixelsToPoints(vertex.y);
      pdf.text(label, labelX, labelY, { align: "left" });
    }
  }
}

/**
 * Render a quarter-circle template to PDF
 * @param {object} pdf - jsPDF instance
 * @param {number} xPos - X position in points
 * @param {number} yPos - Y position in points
 * @param {object} seamAllowanceData - Seam allowance geometry
 * @param {object} dimensions - Shape dimensions in inches
 * @param {boolean} showLabels - Whether to show dimension labels
 */
function renderQuarterCircleTemplate(pdf, xPos, yPos, seamAllowanceData, dimensions, showLabels = true) {
  const sewing = seamAllowanceData.sewingLine;
  const cutting = seamAllowanceData.cuttingLine;

  const centerX = xPos + pixelsToPoints(sewing.cx);
  const centerY = yPos + pixelsToPoints(sewing.cy);
  const sewingRadius = pixelsToPoints(sewing.radius);
  const cuttingRadius = pixelsToPoints(cutting.radius);

  // Draw arc for sewing line (blue, thin)
  pdf.setDrawColor(0, 102, 204);
  pdf.setLineWidth(0.5);
  drawArc(pdf, centerX, centerY, sewingRadius, sewing.startAngle, sewing.endAngle);
  pdf.stroke();

  // Draw arc for cutting line (red, slightly thicker)
  pdf.setDrawColor(204, 0, 0);
  pdf.setLineWidth(1);
  drawArc(pdf, centerX, centerY, cuttingRadius, cutting.startAngle, cutting.endAngle);
  pdf.stroke();

  // Draw radii
  pdf.setDrawColor(0, 102, 204);
  pdf.setLineWidth(0.5);
  const startX = centerX + sewingRadius * Math.cos(sewing.startAngle);
  const startY = centerY + sewingRadius * Math.sin(sewing.startAngle);
  const endX = centerX + sewingRadius * Math.cos(sewing.endAngle);
  const endY = centerY + sewingRadius * Math.sin(sewing.endAngle);
  pdf.line(centerX, centerY, startX, startY);
  pdf.line(centerX, centerY, endX, endY);

  // Add radius label
  if (showLabels && dimensions) {
    pdf.setFontSize(10);
    pdf.setTextColor(0, 0, 0);

    const radiusLabel = dimensions.radius?.toFixed(2) + '"' || '';
    if (radiusLabel) {
      const labelX = centerX + cuttingRadius + inchesToPoints(0.1);
      const labelY = centerY;
      pdf.text(radiusLabel, labelX, labelY);
    }
  }
}

/**
 * Helper: Draw circular arc in PDF
 * @param {object} pdf - jsPDF instance
 * @param {number} cx - Center X in points
 * @param {number} cy - Center Y in points
 * @param {number} radius - Radius in points
 * @param {number} startAngle - Start angle in radians
 * @param {number} endAngle - End angle in radians
 */
function drawArc(pdf, cx, cy, radius, startAngle, endAngle) {
  const segments = 30; // Number of line segments to approximate arc
  const angleStep = (endAngle - startAngle) / segments;

  let x = cx + radius * Math.cos(startAngle);
  let y = cy + radius * Math.sin(startAngle);
  pdf.moveTo(x, y);

  for (let i = 1; i <= segments; i++) {
    const angle = startAngle + i * angleStep;
    x = cx + radius * Math.cos(angle);
    y = cy + radius * Math.sin(angle);
    pdf.lineTo(x, y);
  }
}

/**
 * Render a polygon shape with offset seam allowance as pure vector paths
 * @param {object} pdf - jsPDF instance
 * @param {number} xOffset - X offset in points
 * @param {number} yOffset - Y offset in points
 * @param {object} shape - Shape object with vertices
 * @param {object} dimensions - Shape dimensions in inches
 * @param {boolean} showLabels - Show dimension labels
 */
function renderPolygonAsVectorPath(pdf, xOffset, yOffset, shape, dimensions, showLabels = true) {
  // Extract original vertices
  const vertices = extractShapeVertices(shape);
  if (!isValidPolygon(vertices)) {
    console.error("Invalid polygon vertices for shape:", shape.type);
    return;
  }

  // Calculate offset vertices for seam allowance (1/4")
  const offsetPixels = 0.25 * PIXELS_PER_INCH; // 1/4" in pixels
  const offsetVertices = calculatePolygonOffset(vertices, offsetPixels);

  // Draw sewing line (solid, original shape)
  pdf.setDrawColor(0, 102, 204); // Blue
  pdf.setLineWidth(0.75);
  pdf.setLineDash([]); // Solid
  drawPolygonPath(pdf, xOffset, yOffset, vertices);
  pdf.stroke();

  // Draw cutting line (dashed, offset shape for seam allowance)
  if (offsetVertices.length > 0) {
    pdf.setDrawColor(204, 0, 0); // Red
    pdf.setLineWidth(1);
    pdf.setLineDash([4, 2]); // Dashed pattern
    drawPolygonPath(pdf, xOffset, yOffset, offsetVertices);
    pdf.stroke();
    pdf.setLineDash([]); // Reset dash
  }

  // Add dimension labels
  if (showLabels && dimensions) {
    pdf.setFontSize(10);
    pdf.setTextColor(0, 0, 0);

    const widthLabel = dimensions.width ? dimensions.width.toFixed(2) + '"' : '';
    const heightLabel = dimensions.height ? dimensions.height.toFixed(2) + '"' : '';

    if (widthLabel) {
      // Position below shape
      const centerX = xOffset + pixelsToPoints(vertices[0].x + shape.width / 2);
      const labelY = yOffset + pixelsToPoints(Math.max(...vertices.map(v => v.y))) + inchesToPoints(0.15);
      pdf.text(widthLabel, centerX, labelY, { align: "center" });
    }

    if (heightLabel) {
      // Position to the right
      const labelX = xOffset + pixelsToPoints(Math.max(...vertices.map(v => v.x))) + inchesToPoints(0.15);
      const centerY = yOffset + pixelsToPoints(vertices[0].y + shape.height / 2);
      pdf.text(heightLabel, labelX, centerY, { align: "left" });
    }
  }
}

/**
 * Helper to draw a polygon path in PDF
 * @param {object} pdf - jsPDF instance
 * @param {number} xOffset - X offset in points
 * @param {number} yOffset - Y offset in points
 * @param {Array<object>} vertices - Array of {x, y} vertices
 */
function drawPolygonPath(pdf, xOffset, yOffset, vertices) {
  if (!vertices || vertices.length === 0) return;

  // Move to first vertex
  let vertex = vertices[0];
  pdf.moveTo(xOffset + pixelsToPoints(vertex.x), yOffset + pixelsToPoints(vertex.y));

  // Line to subsequent vertices
  for (let i = 1; i < vertices.length; i++) {
    vertex = vertices[i];
    pdf.lineTo(xOffset + pixelsToPoints(vertex.x), yOffset + pixelsToPoints(vertex.y));
  }

  // Close path back to first vertex
  vertex = vertices[0];
  pdf.lineTo(xOffset + pixelsToPoints(vertex.x), yOffset + pixelsToPoints(vertex.y));
}

/**
 * Render a quarter-circle shape with offset seam allowance as pure vector arcs
 * @param {object} pdf - jsPDF instance
 * @param {number} xOffset - X offset in points
 * @param {number} yOffset - Y offset in points
 * @param {object} shape - Shape object with radius
 * @param {object} dimensions - Shape dimensions in inches
 * @param {boolean} showLabels - Show dimension labels
 */
function renderQuarterCircleAsVectorPath(pdf, xOffset, yOffset, shape, dimensions, showLabels = true) {
  const radiusPixels = shape.radius || 50;
  const offsetPixels = 0.25 * PIXELS_PER_INCH; // 1/4" in pixels

  const cx = xOffset + pixelsToPoints(0); // Center at origin
  const cy = yOffset + pixelsToPoints(radiusPixels);

  const sewingRadiusPoints = pixelsToPoints(radiusPixels);
  const cuttingRadiusPoints = pixelsToPoints(radiusPixels + offsetPixels);

  // Draw quarter-circle sewing line (blue, solid arc)
  pdf.setDrawColor(0, 102, 204);
  pdf.setLineWidth(0.75);
  pdf.setLineDash([]);
  drawArc(pdf, cx, cy, sewingRadiusPoints, -Math.PI / 2, 0);
  pdf.stroke();

  // Draw straight edges of sewing line (quarter-circle has two straight edges)
  const straightStart = { x: cx, y: cy - sewingRadiusPoints };
  const straightEnd = { x: cx + sewingRadiusPoints, y: cy };
  pdf.line(straightStart.x, straightStart.y, cx, cy);
  pdf.line(cx, cy, straightEnd.x, straightEnd.y);

  // Draw quarter-circle cutting line (red, dashed arc with offset)
  pdf.setDrawColor(204, 0, 0);
  pdf.setLineWidth(1);
  pdf.setLineDash([4, 2]);
  drawArc(pdf, cx, cy, cuttingRadiusPoints, -Math.PI / 2, 0);
  pdf.stroke();

  // Draw extended straight edges for cutting line (offset outward by seam allowance)
  const offsetStart = { x: cx - offsetPixels, y: cy - cuttingRadiusPoints };
  const offsetEnd = { x: cx + cuttingRadiusPoints, y: cy + offsetPixels };
  pdf.line(offsetStart.x, offsetStart.y, cx - offsetPixels, cy + offsetPixels);
  pdf.line(cx + offsetPixels, cy - offsetPixels, offsetEnd.x, offsetEnd.y);

  pdf.setLineDash([]); // Reset dash

  // Add radius label
  if (showLabels && dimensions) {
    pdf.setFontSize(10);
    pdf.setTextColor(0, 0, 0);

    const radiusLabel = dimensions.radius ? dimensions.radius.toFixed(2) + '"' : '';
    if (radiusLabel) {
      const labelX = cx + cuttingRadiusPoints + inchesToPoints(0.1);
      const labelY = cy;
      pdf.text(radiusLabel, labelX, labelY);
    }
  }
}

/**
 * Render a circle shape with offset seam allowance as pure vector circles
 * @param {object} pdf - jsPDF instance
 * @param {number} xOffset - X offset in points
 * @param {number} yOffset - Y offset in points
 * @param {object} shape - Shape object with radius
 * @param {object} dimensions - Shape dimensions in inches
 * @param {boolean} showLabels - Show dimension labels
 */
function renderCircleAsVectorPath(pdf, xOffset, yOffset, shape, dimensions, showLabels = true) {
  const radiusPixels = shape.radius || 50;
  const offsetPixels = 0.25 * PIXELS_PER_INCH; // 1/4" in pixels

  const cx = xOffset + pixelsToPoints(radiusPixels);
  const cy = yOffset + pixelsToPoints(radiusPixels);

  const sewingRadiusPoints = pixelsToPoints(radiusPixels);
  const cuttingRadiusPoints = pixelsToPoints(radiusPixels + offsetPixels);

  // Draw sewing line circle (blue, solid)
  pdf.setDrawColor(0, 102, 204);
  pdf.setLineWidth(0.75);
  pdf.circle(cx, cy, sewingRadiusPoints);

  // Draw cutting line circle (red, dashed with offset)
  pdf.setDrawColor(204, 0, 0);
  pdf.setLineWidth(1);
  pdf.setLineDash([4, 2]);
  pdf.circle(cx, cy, cuttingRadiusPoints);
  pdf.setLineDash([]);

  // Add radius label
  if (showLabels && dimensions) {
    pdf.setFontSize(10);
    pdf.setTextColor(0, 0, 0);

    const radiusLabel = dimensions.radius ? dimensions.radius.toFixed(2) + '"' : '';
    if (radiusLabel) {
      const labelX = cx + cuttingRadiusPoints + inchesToPoints(0.1);
      const labelY = cy;
      pdf.text(radiusLabel, labelX, labelY);
    }
  }
}

/**
 * Render a single template on a page
 * Dispatches to shape-specific renderer
 * @param {object} pdf - jsPDF instance
 * @param {number} xPos - X position in points
 * @param {number} yPos - Y position in points
 * @param {object} template - Template object
 * @param {boolean} showLabels - Whether to show dimension labels
 * @param {boolean} showSeamAllowance - Whether to show seam allowance line
 */
function renderTemplate(pdf, xPos, yPos, template, showLabels = true, showSeamAllowance = true) {
  // Try new vector-based rendering first (using geometry)
  if (template.shape && showSeamAllowance) {
    try {
      switch (template.shape.type) {
        case "rectangle":
        case "square":
        case "parallelogram":
        case "diamond":
        case "right-triangle":
          renderPolygonAsVectorPath(pdf, xPos, yPos, template.shape, template.dimensions, showLabels);
          return;

        case "circle":
          renderCircleAsVectorPath(pdf, xPos, yPos, template.shape, template.dimensions, showLabels);
          return;

        case "quarter-circle":
          renderQuarterCircleAsVectorPath(pdf, xPos, yPos, template.shape, template.dimensions, showLabels);
          return;

        default:
          break;
      }
    } catch (err) {
      console.warn("Vector rendering failed, falling back to image:", err);
    }
  }

  // Fallback to image-based rendering
  if (template.imageData && template.seamAllowanceBounds) {
    renderImageTemplate(pdf, xPos, yPos, template, showLabels, showSeamAllowance);
  } else if (template.seamAllowanceData) {
    // Legacy geometry-based rendering
    renderImageTemplate(pdf, xPos, yPos, template, showLabels, showSeamAllowance);
  }
}


/**
 * Render a template using the actual captured image
 * @param {object} pdf - jsPDF instance
 * @param {number} xPos - X position in points
 * @param {number} yPos - Y position in points
 * @param {object} template - Template object with imageData and seamAllowanceBounds
 * @param {boolean} showLabels - Whether to show dimension labels
 */
function renderImageTemplate(pdf, xPos, yPos, template, showLabels = true, showSeamAllowance = true) {
  const { imageData, seamAllowanceBounds, dimensions } = template;

  if (!imageData || !seamAllowanceBounds) return;

  const sewing = seamAllowanceBounds.sewingLine;
  const cutting = seamAllowanceBounds.cuttingLine;

  // Convert pixel dimensions to points
  const sewingLeft = xPos + pixelsToPoints(sewing.minX);
  const sewingTop = yPos + pixelsToPoints(sewing.minY);
  const sewingWidth = pixelsToPoints(sewing.maxX - sewing.minX);
  const sewingHeight = pixelsToPoints(sewing.maxY - sewing.minY);

  const cuttingLeft = xPos + pixelsToPoints(cutting.minX);
  const cuttingTop = yPos + pixelsToPoints(cutting.minY);
  const cuttingWidth = pixelsToPoints(cutting.maxX - cutting.minX);
  const cuttingHeight = pixelsToPoints(cutting.maxY - cutting.minY);

  // Add the image to the PDF
  if (imageData.imageUrl) {
    try {
      pdf.addImage(
        imageData.imageUrl,
        "PNG",
        sewingLeft,
        sewingTop,
        sewingWidth,
        sewingHeight
      );
    } catch (err) {
      console.error("Error adding image to PDF:", err);
    }
  }

  // Draw seam allowance boundary line (red dashed) only if seam allowance is shown
  // This line shows where to cut (includes 1/4" seam allowance)
  if (showSeamAllowance) {
    pdf.setDrawColor(204, 0, 0);
    pdf.setLineWidth(1);
    pdf.setLineDash([3, 3]);
    pdf.rect(cuttingLeft, cuttingTop, cuttingWidth, cuttingHeight);
    pdf.setLineDash([]); // Reset dash pattern
  }

  // Note: We do NOT draw a sewing line box because:
  // - The shape image already shows the shape outline (which is the sewing line)
  // - Drawing a box around it creates confusion for non-rectangular shapes
  // - Only the seam allowance boundary (cutting line) is needed

  // Add dimension labels if requested
  if (showLabels && dimensions) {
    pdf.setFontSize(10);
    pdf.setTextColor(0, 0, 0);

    // For all shape types that have width/height (including quarter-circle now)
    const widthLabel = dimensions.width ? dimensions.width.toFixed(2) + '"' : '';
    const heightLabel = dimensions.height ? dimensions.height.toFixed(2) + '"' : '';

    if (widthLabel) {
      // Width label below cutting line
      const centerX = sewingLeft + sewingWidth / 2;
      const labelY = cuttingTop + cuttingHeight + inchesToPoints(0.15);
      pdf.text(widthLabel, centerX, labelY, { align: "center" });
    }

    if (heightLabel) {
      // Height label to the right of cutting line
      const labelX = cuttingLeft + cuttingWidth + inchesToPoints(0.15);
      const centerY = sewingTop + sewingHeight / 2;
      pdf.text(heightLabel, labelX, centerY, { align: "left" });
    }

    // Handle special dimension types (radius, sideLength, etc.)
    if (!widthLabel && !heightLabel) {
      if (dimensions.radius) {
        const radiusLabel = dimensions.radius.toFixed(2) + '" radius';
        const labelX = sewingLeft + sewingWidth + inchesToPoints(0.15);
        const centerY = sewingTop + sewingHeight / 2;
        pdf.text(radiusLabel, labelX, centerY, { align: "left" });
      } else if (dimensions.sideLength) {
        const sideLabel = dimensions.sideLength.toFixed(2) + '" side';
        const centerX = sewingLeft + sewingWidth / 2;
        const labelY = cuttingTop + cuttingHeight + inchesToPoints(0.15);
        pdf.text(sideLabel, centerX, labelY, { align: "center" });
      }
    }
  }
}

/**
 * Render scale reference boxes (1 inch and 1 cm) at bottom of PDF page
 * Helps users verify printer settings during printing
 * @param {object} pdf - jsPDF instance
 * @param {number} pageHeight - Page height in points
 * @param {number} margin - Margin from bottom in inches
 */
function renderScaleReference(pdf, pageHeight, margin = 0.5) {
  const marginPoints = inchesToPoints(margin);
  const inchBoxSize = inchesToPoints(1); // 1 inch = 72 points
  const cmBoxSize = (1 / 2.54) * inchBoxSize; // 1 cm in points

  // Position at bottom left of page
  const boxY = pageHeight - marginPoints - inchBoxSize;
  const boxStartX = inchesToPoints(0.5);

  // Draw 1-inch reference box
  pdf.setDrawColor(0, 0, 0);
  pdf.setLineWidth(1);
  pdf.rect(boxStartX, boxY, inchBoxSize, inchBoxSize);

  // Label 1-inch box
  pdf.setFontSize(9);
  pdf.setTextColor(0, 0, 0);
  pdf.text('1"', boxStartX + inchBoxSize / 2, boxY + inchBoxSize + inchesToPoints(0.1), {
    align: 'center',
  });

  // Draw 1-cm reference box next to 1-inch box
  const cmBoxStartX = boxStartX + inchBoxSize + inchesToPoints(0.3);
  const cmBoxY = boxY + (inchBoxSize - cmBoxSize) / 2;

  pdf.rect(cmBoxStartX, cmBoxY, cmBoxSize, cmBoxSize);

  // Label 1-cm box
  pdf.text('1cm', cmBoxStartX + cmBoxSize / 2, cmBoxY + cmBoxSize + inchesToPoints(0.1), {
    align: 'center',
  });
}

/**
 * Generate PDF from template data
 * @param {array} templates - Array of {shape, seamAllowanceData, dimensions}
 * @param {object} options - Export options
 *   - showLabels: boolean (default true)
 *   - showSeamAllowance: boolean (default true)
 *   - layoutMode: 'onePerPage' or 'allOnOne' (default 'allOnOne')
 * @returns {jsPDF} Generated PDF document
 */
export function generateTemplatePDF(templates, options = {}) {
  const { showLabels = true, showSeamAllowance = true, layoutMode = "allOnOne" } = options;

  if (!templates || templates.length === 0) {
    throw new Error("No templates provided for export");
  }

  const pageSize = getPDFPageSize();
  const marginPoints = inchesToPoints(PDF_MARGIN_INCHES);

  // Create PDF in portrait orientation, letter size
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: "letter",
  });

  if (layoutMode === "onePerPage") {
    // One template per page with fixed margins
    templates.forEach((template, index) => {
      if (index > 0) {
        pdf.addPage();
      }

      // Use fixed margins - simple and predictable
      const xPos = PDF_MARGIN_POINTS;
      const yPos = PDF_MARGIN_POINTS;

      renderTemplate(pdf, xPos, yPos, template, showLabels, showSeamAllowance);
    });
  } else {
    // All templates on one (or multiple) pages
    let currentX = marginPoints;
    let currentY = marginPoints;
    let currentPageIndex = 0;

    templates.forEach((template, index) => {
      const templateBounds = getTemplateBounds(template);
      const templateWidth = pixelsToPoints(templateBounds.maxX - templateBounds.minX);
      const templateHeight = pixelsToPoints(templateBounds.maxY - templateBounds.minY);

      const spacing = inchesToPoints(0.25); // 0.25" spacing between templates
      const availableWidth = pageSize.width - 2 * marginPoints;
      const availableHeight = pageSize.height - 2 * marginPoints;

      // Check if template fits on current page
      if (
        currentX + templateWidth + marginPoints > pageSize.width &&
        currentY + templateHeight + marginPoints < pageSize.height
      ) {
        // Move to next column
        currentX = marginPoints;
        currentY += templateHeight + spacing;
      }

      if (currentY + templateHeight + marginPoints > pageSize.height) {
        // Move to next page
        pdf.addPage();
        currentPageIndex++;
        currentX = marginPoints;
        currentY = marginPoints;
      }

      renderTemplate(pdf, currentX, currentY, template, showLabels, showSeamAllowance);

      currentX += templateWidth + spacing;
    });
  }

  // Add scale reference to the last page
  renderScaleReference(pdf, pageSize.height);

  return pdf;
}

/**
 * Helper: Get bounding box of a template
 * @param {object} template - Template object with seamAllowanceData
 * @returns {object} {minX, minY, maxX, maxY} in pixels
 */
function getTemplateBounds(template) {
  // Handle new vector-based templates using shape geometry
  if (template.shape) {
    const offsetPixels = 0.25 * PIXELS_PER_INCH; // 1/4" seam allowance
    
    if (template.shape.type === "circle" || template.shape.type === "quarter-circle") {
      // For circles, bounds are simple: center ± (radius + offset)
      const radius = template.shape.radius || 50;
      const totalRadius = radius + offsetPixels;
      return {
        minX: -totalRadius,
        minY: -totalRadius,
        maxX: totalRadius,
        maxY: totalRadius,
      };
    } else {
      // For polygons, extract vertices and calculate offset bounds
      const vertices = extractShapeVertices(template.shape);
      if (vertices && vertices.length > 0) {
        const offsetVertices = calculatePolygonOffset(vertices, offsetPixels);
        const allVertices = [...vertices, ...offsetVertices];
        const xs = allVertices.map((v) => v.x);
        const ys = allVertices.map((v) => v.y);
        return {
          minX: Math.min(...xs),
          minY: Math.min(...ys),
          maxX: Math.max(...xs),
          maxY: Math.max(...ys),
        };
      }
    }
  }

  // Handle new WYSIWYG image-based templates
  if (template.seamAllowanceBounds && template.imageData) {
    const cutting = template.seamAllowanceBounds.cuttingLine;
    if (cutting && cutting.minX !== undefined) {
      return {
        minX: cutting.minX,
        minY: cutting.minY,
        maxX: cutting.maxX,
        maxY: cutting.maxY,
      };
    }
  }

  // Handle old geometry-based templates
  const cutting = template.seamAllowanceData?.cuttingLine;

  if (!cutting) {
    return { minX: 0, minY: 0, maxX: 100, maxY: 100 };
  }

  // Handle different cutting line formats
  if (cutting.minX !== undefined) {
    return {
      minX: cutting.minX,
      minY: cutting.minY,
      maxX: cutting.maxX,
      maxY: cutting.maxY,
    };
  }

  if (cutting.radius !== undefined && cutting.cx !== undefined) {
    const radius = cutting.radius;
    const cx = cutting.cx;
    const cy = cutting.cy;
    return {
      minX: cx - radius,
      minY: cy - radius,
      maxX: cx + radius,
      maxY: cy + radius,
    };
  }

  if (cutting.vertices && Array.isArray(cutting.vertices)) {
    const xs = cutting.vertices.map((v) => v.x);
    const ys = cutting.vertices.map((v) => v.y);
    return {
      minX: Math.min(...xs),
      minY: Math.min(...ys),
      maxX: Math.max(...xs),
      maxY: Math.max(...ys),
    };
  }

  return { minX: 0, minY: 0, maxX: 100, maxY: 100 };
}

/**
 * Download PDF to user's device
 * @param {jsPDF} pdf - Generated PDF document
 * @param {string} filename - Filename for download (e.g., "template.pdf")
 */
export function downloadPDF(pdf, filename = "template.pdf") {
  pdf.save(filename);
}

/**
 * Get PDF export constants
 * @returns {object} {MARGIN_INCHES, MARGIN_PIXELS}
 */
export function getPDFConstants() {
  return {
    MARGIN_INCHES: PDF_MARGIN_INCHES,
    MARGIN_PIXELS: PDF_MARGIN_PIXELS,
  };
}
