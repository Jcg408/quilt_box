import { useState, useEffect } from 'react';
import { useTemplateExport } from '../../hooks/useTemplateExport.js';

function ExportTemplateDialog({
  isOpen = false,
  selectedShape = null,
  shapeRefs = null,
  designName = 'design',
  onClose = () => {},
}) {
  const [showDimensionLabels, setShowDimensionLabels] = useState(true);
  const [showSeamAllowance, setShowSeamAllowance] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);

  const { exportToPDF, extractPreview } = useTemplateExport(shapeRefs);

  useEffect(() => {
    if (isOpen && selectedShape && shapeRefs) {
      const load = async () => {
        try {
          const image = await extractPreview(selectedShape);
          setPreviewImage(image);
        } catch (err) {
          console.error('Error loading preview:', err);
          setError('Could not load shape preview');
        }
      };
      load();
    }
  }, [isOpen, selectedShape, shapeRefs, extractPreview]);

  if (!isOpen || !selectedShape) {
    return null;
  }

  const handleExport = async () => {
    setIsExporting(true);
    setError(null);
    try {
      const filename = `${designName}_${selectedShape.name || selectedShape.type}.pdf`;
      const success = await exportToPDF(selectedShape, filename, {
        showDimensionLabels,
        showSeamAllowance,
      });
      if (success) {
        onClose();
      } else {
        setError('Export failed. Please try again.');
      }
    } catch (err) {
      setError(err.message || 'An error occurred during export');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 overflow-auto">
      <div className="w-full max-w-4xl rounded-lg bg-white p-8 shadow-xl my-8">
        <h2 className="mb-6 text-2xl font-semibold text-theme-blue">
          Export Template: {selectedShape.name || selectedShape.type}
        </h2>

        <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Shape Preview */}
          <div className="lg:col-span-2">
            <div className="rounded-lg bg-slate-50 p-4 border border-slate-200">
              <h3 className="mb-3 text-sm font-semibold text-slate-700">Preview</h3>
              <div className="bg-white border border-slate-300 rounded p-3 flex items-center justify-center min-h-64 max-h-80">
                {previewImage ? (
                  <img
                    src={previewImage}
                    alt="Shape preview"
                    className="max-w-full max-h-full object-contain"
                  />
                ) : (
                  <p className="text-slate-400">Loading preview...</p>
                )}
              </div>
            </div>
          </div>

          {/* Options */}
          <div className="space-y-4">
            <div className="rounded-lg bg-slate-50 p-4">
              <h3 className="mb-3 text-sm font-semibold text-slate-700">Export Options</h3>
              <div className="space-y-3">
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={showSeamAllowance}
                    onChange={(e) => setShowSeamAllowance(e.target.checked)}
                    disabled={isExporting}
                    className="h-4 w-4"
                  />
                  <span className="text-sm text-slate-700">Seam allowance (1/4")</span>
                </label>

                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={showDimensionLabels}
                    onChange={(e) => setShowDimensionLabels(e.target.checked)}
                    disabled={isExporting}
                    className="h-4 w-4"
                  />
                  <span className="text-sm text-slate-700">Dimension labels</span>
                </label>
              </div>
            </div>

            <div className="rounded-lg bg-blue-50 p-4 text-sm text-slate-700">
              <p className="font-semibold mb-1">Scale Reference</p>
              <p className="text-xs">1" and 1cm boxes included for printer calibration.</p>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-3">
          <button
            type="button"
            className="px-6 py-2 rounded border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={onClose}
            disabled={isExporting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="px-6 py-2 rounded bg-theme-blue text-white hover:bg-theme-blue/90 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={handleExport}
            disabled={isExporting || !previewImage}
          >
            {isExporting ? 'Exporting...' : 'Export PDF'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ExportTemplateDialog;
