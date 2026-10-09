import { useColorManagement } from "../../hooks/useColorManagement.js";
import { useShapeDimensions } from "../../hooks/useShapeDimensions.js";
import { useSwatchImport } from "../../hooks/useSwatchImport.js";
import { useBlockEditorContext } from "../../contexts/BlockEditorContext.jsx";
import CustomHint from "../ui/CustomHint.jsx";
import ShapeProperties from "./ShapeProperties.jsx";
import "../../styles/PropertiesPanel.css";

function PropertiesPanel() {
  const {
    selectedShape,
    selectedIds,
    selectedCount,
    canUndo,
    canPaste,
    updateShapeById,
    updateShapesByIds,
    fillDragMode,
    toggleFillDragMode,
    onUndo,
    onCopy,
    onPaste,
    onDelete,
  } = useBlockEditorContext();

  const onUpdateShape = updateShapeById;

  // Use custom hooks for color and dimension management
  const {
    fillColor,
    strokeColor,
    strokeWidth,
    colorHistory,
    showFillPicker,
    setShowFillPicker,
    showStrokePicker,
    setShowStrokePicker,
    fillPickerRef,
    strokePickerRef,
    handleFillColorChange,
    handleFillColorTextChange,
    handleStrokeColorChange,
    handleStrokeColorTextChange,
    handleStrokeWidthChange,
    copyFillToStroke,
    copyStrokeToFill,
    applyHistoryColor,
    clearColorHistory,
  } = useColorManagement(selectedShape, onUpdateShape);

  const { width, height, radius, handleWidthChange, handleHeightChange, handleRadiusChange } =
    useShapeDimensions(selectedShape, onUpdateShape);

  const { swatches, loading: swatchesLoading, error: swatchesError } = useSwatchImport(true);

  return (
    <div className="properties-panel" id="properties">
      <div className="space-y-4 border-b border-slate-200 pb-4">
        <div className="flex items-center justify-center gap-2">
          <h3 className="text-center text-sm font-semibold tracking-wide text-theme-blue sm:text-lg">
            Manage Shapes
          </h3>
          <CustomHint />
        </div>

        {!selectedShape && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center text-sm text-slate-600">
            {selectedCount > 1 ? (
              <>
                <p className="font-semibold text-theme-blue">{selectedCount} shapes selected</p>
                <small className="mt-1 block text-xs text-slate-500">
                  Use the actions above to manage your selection
                </small>
              </>
            ) : (
              <span className="italic">Select a shape to edit its properties</span>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            className="manage-shapes-action-btn manage-shapes-action-btn--primary"
            onClick={onCopy}
            disabled={selectedCount === 0}
            title="Copy selected shape(s)"
          >
            Copy
          </button>
          <button
            type="button"
            className="manage-shapes-action-btn manage-shapes-action-btn--primary"
            onClick={onPaste}
            disabled={!canPaste}
            title="Paste copied shape(s)"
          >
            Paste
          </button>
          <button
            type="button"
            className="manage-shapes-action-btn manage-shapes-action-btn--danger"
            onClick={onDelete}
            disabled={selectedCount === 0}
            title="Delete selected shape(s)"
          >
            Delete
          </button>
          <button
            type="button"
            className="manage-shapes-action-btn manage-shapes-action-btn--neutral"
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo last action"
          >
            Undo
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-visible">
        <ShapeProperties
          selectedShape={selectedShape}
          selectedIds={selectedIds}
          selectedCount={selectedCount}
          fillColor={fillColor}
          strokeColor={strokeColor}
          strokeWidth={strokeWidth}
          colorHistory={colorHistory}
          showFillPicker={showFillPicker}
          setShowFillPicker={setShowFillPicker}
          showStrokePicker={showStrokePicker}
          setShowStrokePicker={setShowStrokePicker}
          fillPickerRef={fillPickerRef}
          strokePickerRef={strokePickerRef}
          handleFillColorChange={handleFillColorChange}
          handleFillColorTextChange={handleFillColorTextChange}
          handleStrokeColorChange={handleStrokeColorChange}
          handleStrokeColorTextChange={handleStrokeColorTextChange}
          handleStrokeWidthChange={handleStrokeWidthChange}
          copyFillToStroke={copyFillToStroke}
          copyStrokeToFill={copyStrokeToFill}
          applyHistoryColor={applyHistoryColor}
          clearColorHistory={clearColorHistory}
          width={width}
          height={height}
          radius={radius}
          handleWidthChange={handleWidthChange}
          handleHeightChange={handleHeightChange}
          handleRadiusChange={handleRadiusChange}
          swatches={swatches}
          swatchesLoading={swatchesLoading}
          swatchesError={swatchesError}
          onUpdateShape={onUpdateShape}
          fillDragMode={fillDragMode}
          onToggleFillDragMode={toggleFillDragMode}
        />
      </div>
    </div>
  );
}

export default PropertiesPanel;
