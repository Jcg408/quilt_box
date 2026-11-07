import React, { useState, useEffect } from 'react';
import { PIXELS_PER_INCH } from '../../utils/constants.js';
import { extractShapeImage } from '../../utils/shapeImageUtils.js';

/**
 * TemplatePreview Component
 * Displays a WYSIWYG preview of the template using actual shape images
 * Shows seam allowance guides around the image
 *
 * Props:
 *   - templates: Array of {shape, imageData, seamAllowanceBounds} or {shape, stageRef}
 *   - showLabels: Boolean, whether to show dimension labels
 *   - layoutMode: 'allOnOne' or 'onePerPage'
 */
export default function TemplatePreview({ templates = [], showLabels = true, layoutMode = 'allOnOne' }) {
  const [processedTemplates, setProcessedTemplates] = useState([]);
  const [loading, setLoading] = useState(false);

  // Extract images from templates that have stageRef but no imageData
  useEffect(() => {
    const processTemplates = async () => {
      if (!templates || templates.length === 0) {
        setProcessedTemplates([]);
        return;
      }

      setLoading(true);
      const processed = [];

      for (const template of templates) {
        // If template already has imageData, use it directly
        if (template.imageData) {
          processed.push(template);
        }
        // If template has stageRef and shape.id, extract the image
        else if (template.stageRef && template.shape?.id) {
          try {
            const imageData = await extractShapeImage(template.shape.id, template.stageRef);
            processed.push({
              ...template,
              imageData,
            });
          } catch (err) {
            console.error('Error extracting image:', err);
            processed.push(template);
          }
        } else {
          processed.push(template);
        }
      }

      setProcessedTemplates(processed);
      setLoading(false);
    };

    processTemplates();
  }, [templates]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96 bg-gray-100 rounded border border-gray-300">
        <p className="text-gray-500">Loading preview...</p>
      </div>
    );
  }

  if (!processedTemplates || processedTemplates.length === 0) {
    return (
      <div className="flex items-center justify-center h-96 bg-gray-100 rounded border border-gray-300">
        <p className="text-gray-500">No shapes to preview</p>
      </div>
    );
  }

  // Calculate canvas dimensions based on templates
  const canvasWidth = 400;
  const canvasHeight = 500;
  const padding = 20;

  // Calculate bounds of all templates combined
  const allBounds = processedTemplates
    .map((t) => {
      if (t.imageData && t.seamAllowanceBounds) {
        return {
          minX: t.seamAllowanceBounds.cuttingLine.minX,
          minY: t.seamAllowanceBounds.cuttingLine.minY,
          maxX: t.seamAllowanceBounds.cuttingLine.maxX,
          maxY: t.seamAllowanceBounds.cuttingLine.maxY,
        };
      }
      return { minX: 0, minY: 0, maxX: 100, maxY: 100 };
    });

  let minX = Math.min(...allBounds.map((b) => b.minX));
  let minY = Math.min(...allBounds.map((b) => b.minY));
  let maxX = Math.max(...allBounds.map((b) => b.maxX));
  let maxY = Math.max(...allBounds.map((b) => b.maxY));

  const contentWidth = maxX - minX;
  const contentHeight = maxY - minY;

  // Calculate scale to fit in canvas
  const availableWidth = canvasWidth - 2 * padding;
  const availableHeight = canvasHeight - 2 * padding;
  const scaleX = availableWidth / (contentWidth || 1);
  const scaleY = availableHeight / (contentHeight || 1);
  const scale = Math.min(scaleX, scaleY, 1);

  // Calculate offset to center content
  const scaledWidth = contentWidth * scale;
  const scaledHeight = contentHeight * scale;
  const offsetX = (canvasWidth - scaledWidth) / 2 - minX * scale;
  const offsetY = (canvasHeight - scaledHeight) / 2 - minY * scale;

  return (
    <div className="border border-gray-300 rounded bg-white overflow-auto">
      <svg
        width={canvasWidth}
        height={canvasHeight}
        viewBox={`0 0 ${canvasWidth} ${canvasHeight}`}
        className="w-full"
      >
        {/* Background */}
        <rect width={canvasWidth} height={canvasHeight} fill="white" />

        {/* Render each template */}
        {processedTemplates.map((template, index) => (
          <g key={`template-${index}`}>
            {template.imageData && template.seamAllowanceBounds
              ? renderImageTemplate(template, scale, offsetX, offsetY, showLabels)
              : renderPlaceholder(template, scale, offsetX, offsetY)}
          </g>
        ))}
      </svg>
    </div>
  );
}

/**
 * Render a template using the actual captured image
 */
function renderImageTemplate(template, scale, offsetX, offsetY, showLabels) {
  const { imageData, seamAllowanceBounds, dimensions } = template;

  if (!imageData || !seamAllowanceBounds) return null;

  const sewing = seamAllowanceBounds.sewingLine;
  const cutting = seamAllowanceBounds.cuttingLine;

  const elements = [];

  // Sewing line bounds (actual image)
  const sewingMinX = offsetX + sewing.minX * scale;
  const sewingMinY = offsetY + sewing.minY * scale;
  const sewingWidth = (sewing.maxX - sewing.minX) * scale;
  const sewingHeight = (sewing.maxY - sewing.minY) * scale;

  // Cutting line bounds (with seam allowance)
  const cuttingMinX = offsetX + cutting.minX * scale;
  const cuttingMinY = offsetY + cutting.minY * scale;
  const cuttingWidth = (cutting.maxX - cutting.minX) * scale;
  const cuttingHeight = (cutting.maxY - cutting.minY) * scale;

  // Render image using foreign object
  elements.push(
    <foreignObject
      key="image"
      x={sewingMinX}
      y={sewingMinY}
      width={sewingWidth}
      height={sewingHeight}
    >
      <img
        src={imageData.imageUrl}
        alt="Shape template"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
        }}
      />
    </foreignObject>
  );

  // Draw cutting line (red dashed)
  elements.push(
    <rect
      key="cutting-line"
      x={cuttingMinX}
      y={cuttingMinY}
      width={cuttingWidth}
      height={cuttingHeight}
      fill="none"
      stroke="#cc0000"
      strokeWidth="1.5"
      strokeDasharray="3,3"
    />
  );

  // Draw sewing line (blue solid)
  elements.push(
    <rect
      key="sewing-line"
      x={sewingMinX}
      y={sewingMinY}
      width={sewingWidth}
      height={sewingHeight}
      fill="none"
      stroke="#0066cc"
      strokeWidth="1"
    />
  );

  // Add dimension labels if requested
  if (showLabels && dimensions) {
    if (dimensions.width) {
      const widthLabel = dimensions.width.toFixed(2) + '"';
      elements.push(
        <text
          key="width-label"
          x={sewingMinX + sewingWidth / 2}
          y={cuttingMinY - 5}
          textAnchor="middle"
          fontSize="10"
          fill="#333"
        >
          {widthLabel}
        </text>
      );
    }

    if (dimensions.height) {
      const heightLabel = dimensions.height.toFixed(2) + '"';
      elements.push(
        <text
          key="height-label"
          x={cuttingMinX - 8}
          y={sewingMinY + sewingHeight / 2}
          textAnchor="end"
          dominantBaseline="middle"
          fontSize="10"
          fill="#333"
        >
          {heightLabel}
        </text>
      );
    }
  }

  return elements;
}

/**
 * Render placeholder when image not available
 */
function renderPlaceholder(template, scale, offsetX, offsetY) {
  return (
    <rect
      x={offsetX + 10 * scale}
      y={offsetY + 10 * scale}
      width={200 * scale}
      height={200 * scale}
      fill="#f3f4f6"
      stroke="#9ca3af"
      strokeWidth="1"
      strokeDasharray="3,3"
    />
  );
}
