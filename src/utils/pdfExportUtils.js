import jsPDF from "jspdf";

/**
 * PDF Export Utilities (Simplified)
 * Renders shape template images to PDF with proper margins
 * Uses WYSIWYG double-stroke visualization approach
 */

const PDF_MARGIN_INCHES = 1.0; // 1.0" margins
const PDF_MARGIN_POINTS = inchesToPoints(PDF_MARGIN_INCHES);

/**
 * Convert inches to PDF points
 * 1 inch = 72 points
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
 * Convert pixels to PDF points
 * @param {number} pixels - Value in pixels
 * @returns {number} Value in PDF points
 */
function pixelsToPoints(pixels) {
  // Assuming 100 pixels = 1 inch (matches PIXELS_PER_INCH constant)
  const inches = pixels / 100;
  return inches * 72;
}

/**
 * Render a template image to the PDF
 * @param {object} pdf - jsPDF instance
 * @param {number} xPos - X position in points
 * @param {number} yPos - Y position in points
 * @param {object} template - Template object containing imageData
 */
function renderTemplate(pdf, xPos, yPos, template) {
  const { imageData } = template;

  if (!imageData || !imageData.imageUrl) {
    console.error("No image data available for template");
    return;
  }

  // Convert image dimensions from pixels to points
  const widthPoints = pixelsToPoints(imageData.width);
  const heightPoints = pixelsToPoints(imageData.height);

  // Add the image to the PDF
  try {
    pdf.addImage(imageData.imageUrl, "PNG", xPos, yPos, widthPoints, heightPoints);
  } catch (error) {
    console.error("Failed to add image to PDF:", error);
  }
}

/**
 * Generate a PDF with template(s)
 * @param {array} templates - Array of template objects with imageData
 * @param {object} options - Export options
 * @returns {object} jsPDF instance
 * @throws {Error} If no templates provided
 */
export function generateTemplatePDF(templates, options = {}) {
  if (!templates || !Array.isArray(templates) || templates.length === 0) {
    throw new Error("No templates provided for export");
  }

  const { layoutMode = "onePerPage" } = options;

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: "letter",
  });

  const pageSize = getPDFPageSize();

  if (layoutMode === "onePerPage") {
    // One template per page with fixed margins
    templates.forEach((template, index) => {
      if (index > 0) {
        pdf.addPage();
      }

      // Use fixed margins - simple and predictable
      const xPos = PDF_MARGIN_POINTS;
      const yPos = PDF_MARGIN_POINTS;

      renderTemplate(pdf, xPos, yPos, template);
    });
  }

  return pdf;
}

/**
 * Download a PDF
 * @param {object} pdf - jsPDF instance
 * @param {string} filename - Output filename
 */
export function downloadPDF(pdf, filename = "quilting_template.pdf") {
  pdf.save(filename);
}
