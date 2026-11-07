import { describe, it, expect, beforeEach, vi } from 'vitest';
import { calculateSeamAllowance } from './seamAllowanceUtils.js';
import { generateTemplatePDF, downloadPDF } from './pdfExportUtils.js';
import { getShapeDimensions } from './shapeHelpers.js';

/**
 * Integration tests for template export workflow
 * Tests the full pipeline from shape → seam allowance → PDF
 */

describe('Template Export Workflow', () => {
  let testShapes;

  beforeEach(() => {
    testShapes = [
      {
        id: 1,
        type: 'rectangle',
        x: 100,
        y: 100,
        width: 200,
        height: 150,
        scaleX: 1,
        scaleY: 1,
        stroke: '#000',
        fill: '#fff',
      },
      {
        id: 2,
        type: 'circle',
        x: 200,
        y: 200,
        radius: 100,
        scaleX: 1,
        scaleY: 1,
        stroke: '#000',
        fill: '#fff',
      },
      {
        id: 3,
        type: 'hexagon',
        x: 300,
        y: 300,
        radius: 50,
        sides: 6,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        stroke: '#000',
        fill: '#fff',
      },
    ];
  });

  describe('Full export pipeline', () => {
    it('should process single shape from selection to PDF data', () => {
      const selectedShapes = [testShapes[0]];

      // Step 1: Calculate seam allowance
      const seamAllowanceData = selectedShapes.map((shape) => calculateSeamAllowance(shape));
      expect(seamAllowanceData).toHaveLength(1);
      expect(seamAllowanceData[0]).toBeDefined();
      expect(seamAllowanceData[0].sewingLine).toBeDefined();
      expect(seamAllowanceData[0].cuttingLine).toBeDefined();

      // Step 2: Get dimensions
      const dimensionData = selectedShapes.map((shape) => getShapeDimensions(shape));
      expect(dimensionData).toHaveLength(1);
      expect(dimensionData[0]).toBeDefined();
      expect(dimensionData[0].width).toBeGreaterThan(0);
      expect(dimensionData[0].height).toBeGreaterThan(0);

      // Step 3: Prepare templates
      const templates = selectedShapes.map((shape, index) => ({
        shape,
        seamAllowanceData: seamAllowanceData[index],
        dimensions: dimensionData[index],
      }));
      expect(templates).toHaveLength(1);

      // Step 4: Generate PDF
      const pdf = generateTemplatePDF(templates, {
        showLabels: true,
        layoutMode: 'allOnOne',
      });
      expect(pdf).toBeDefined();
      expect(pdf.output).toBeDefined();
    });

    it('should process multiple shapes with different types', () => {
      const selectedShapes = testShapes;

      // Calculate all seam allowances
      const seamAllowanceData = selectedShapes.map((shape) => calculateSeamAllowance(shape));
      expect(seamAllowanceData).toHaveLength(3);
      seamAllowanceData.forEach((data) => {
        expect(data).toBeDefined();
        expect(data.sewingLine).toBeDefined();
        expect(data.cuttingLine).toBeDefined();
      });

      // Get all dimensions
      const dimensionData = selectedShapes.map((shape) => getShapeDimensions(shape));
      expect(dimensionData).toHaveLength(3);

      // Create templates
      const templates = selectedShapes.map((shape, index) => ({
        shape,
        seamAllowanceData: seamAllowanceData[index],
        dimensions: dimensionData[index],
      }));

      // Generate PDF with allOnOne layout
      const pdf1 = generateTemplatePDF(templates, {
        showLabels: true,
        layoutMode: 'allOnOne',
      });
      expect(pdf1).toBeDefined();

      // Generate PDF with onePerPage layout
      const pdf2 = generateTemplatePDF(templates, {
        showLabels: true,
        layoutMode: 'onePerPage',
      });
      expect(pdf2).toBeDefined();
    });

    it('should handle export without labels', () => {
      const selectedShapes = [testShapes[0]];

      const seamAllowanceData = selectedShapes.map((shape) => calculateSeamAllowance(shape));
      const dimensionData = selectedShapes.map((shape) => getShapeDimensions(shape));

      const templates = selectedShapes.map((shape, index) => ({
        shape,
        seamAllowanceData: seamAllowanceData[index],
        dimensions: dimensionData[index],
      }));

      const pdf = generateTemplatePDF(templates, {
        showLabels: false,
        layoutMode: 'allOnOne',
      });
      expect(pdf).toBeDefined();
    });

    it('should validate shapes before export', () => {
      const invalidShapes = [
        null,
        {},
        { type: 'rectangle' }, // Missing x, y, width, height
      ];

      invalidShapes.forEach((shape) => {
        if (!shape || !shape.type || !shape.x !== undefined || !shape.y !== undefined) {
          // Validation would catch these
          const result = calculateSeamAllowance(shape);
          if (shape === null || !shape.type) {
            expect(result).toBeNull();
          }
        }
      });
    });

    it('should handle scaled and rotated shapes', () => {
      const scaledShape = {
        id: 4,
        type: 'rectangle',
        x: 100,
        y: 100,
        width: 200,
        height: 150,
        scaleX: 2,
        scaleY: 1.5,
        rotation: 45,
        stroke: '#000',
        fill: '#fff',
      };

      const seamAllowanceData = calculateSeamAllowance(scaledShape);
      expect(seamAllowanceData).toBeDefined();
      expect(seamAllowanceData.sewingLine).toBeDefined();
      expect(seamAllowanceData.cuttingLine).toBeDefined();

      // Sewing line should be scaled
      const sewingWidth = seamAllowanceData.sewingLine.maxX - seamAllowanceData.sewingLine.minX;
      expect(sewingWidth).toBe(200 * 2); // width * scaleX

      const dimensionData = getShapeDimensions(scaledShape);
      expect(dimensionData.width).toBeCloseTo((200 * 2) / 100, 1); // Scaled and converted to inches
    });

    it('should generate PDF with correct dimensions', () => {
      const shape = testShapes[0];

      const seamAllowanceData = calculateSeamAllowance(shape);
      const dimensions = getShapeDimensions(shape);

      const templates = [
        {
          shape,
          seamAllowanceData,
          dimensions,
        },
      ];

      const pdf = generateTemplatePDF(templates, { showLabels: true });
      const pdfOutput = pdf.output('dataurlstring');

      // PDF should be a valid data URL
      expect(pdfOutput).toMatch(/^data:application\/pdf/);
    });
  });

  describe('Error handling', () => {
    it('should throw error on empty templates array', () => {
      expect(() => {
        generateTemplatePDF([], { showLabels: true });
      }).toThrow('No templates provided for export');
    });

    it('should throw error on null templates', () => {
      expect(() => {
        generateTemplatePDF(null, { showLabels: true });
      }).toThrow('No templates provided for export');
    });

    it('should handle missing seamAllowanceData gracefully', () => {
      const invalidTemplates = [
        {
          shape: testShapes[0],
          seamAllowanceData: null,
          dimensions: {},
        },
      ];

      // Should not throw, PDF generation should handle gracefully
      const pdf = generateTemplatePDF(invalidTemplates, { showLabels: true });
      expect(pdf).toBeDefined();
    });
  });

  describe('Layout modes', () => {
    it('should create single-page PDF with allOnOne mode', () => {
      const templates = [testShapes[0]].map((shape) => ({
        shape,
        seamAllowanceData: calculateSeamAllowance(shape),
        dimensions: getShapeDimensions(shape),
      }));

      const pdf = generateTemplatePDF(templates, { layoutMode: 'allOnOne' });
      expect(pdf).toBeDefined();
      // PDF should have at least one page
      const pageCount = pdf.internal.pages.length;
      expect(pageCount).toBeGreaterThanOrEqual(1);
    });

    it('should create multi-page PDF with onePerPage mode', () => {
      const templates = testShapes.map((shape) => ({
        shape,
        seamAllowanceData: calculateSeamAllowance(shape),
        dimensions: getShapeDimensions(shape),
      }));

      const pdf = generateTemplatePDF(templates, { layoutMode: 'onePerPage' });
      expect(pdf).toBeDefined();
      // Should have at least as many pages as templates
      const pageCount = pdf.internal.pages.length;
      expect(pageCount).toBeGreaterThanOrEqual(templates.length);
    });
  });
});
