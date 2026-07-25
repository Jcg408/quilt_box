import { useState } from "react";
import { useColorManagement } from "../../hooks/useColorManagement.js";
import { useShapeDimensions } from "../../hooks/useShapeDimensions.js";
import { useImportImages } from "../../hooks/useImportImages.js";
import { useEditorContext } from "../../contexts/EditorContext.jsx";
import PanelNavigation from "./PanelNavigation.jsx";
import ShapeActions from "./ShapeActions.jsx";
import ShapeProperties from "./ShapeProperties.jsx";
import "../../styles/PropertiesPanel.css";

function PropertiesPanel() {
  const [activeTab, setActiveTab] = useState("properties");
  const [showQuickReference, setShowQuickReference] = useState(false);
  const {
    selectedShape,
    selectedCount,
    updateShapeById,
    fillDragMode,
    toggleFillDragMode,
    customShapes,
    saveCustomShape,
    addCustomShape,
    deleteCustomShape,
  } = useEditorContext();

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

  const {
    width,
    height,
    radius,
    handleWidthChange,
    handleHeightChange,
    handleRadiusChange,
  } = useShapeDimensions(selectedShape, onUpdateShape);

  const {
    swatches,
    loading: swatchesLoading,
    error: swatchesError,
  } = useImportImages(true);

  const effectiveActiveTab = selectedShape ? activeTab : "properties";

  return (
    <div className="properties-panel">
      <div className="properties-panel-header">
        <div className="properties-title-row">
          <h3>Shape Editor</h3>
          <button
            type="button"
            className="quick-ref-button"
            onClick={() => setShowQuickReference((value) => !value)}
          >
            Quick References
          </button>
        </div>
        <PanelNavigation
          activeTab={effectiveActiveTab}
          onTabChange={setActiveTab}
          disabled={!selectedShape}
        />
        {showQuickReference && (
          <div className="quick-reference-section">
            <ul className="shortcuts-list">
              <li>
                <strong>Click</strong> select shape
              </li>
              <li>
                <strong>Double-Click</strong> transform mode
              </li>
              <li>
                <strong>Enter</strong> transform selected
              </li>
              <li>
                <strong>Escape</strong> exit transform
              </li>
              <li>
                <strong>Cmd/Ctrl+A</strong> select all
              </li>
              <li>
                <strong>Cmd/Ctrl+C</strong> copy
              </li>
              <li>
                <strong>Cmd/Ctrl+V</strong> paste
              </li>
              <li>
                <strong>Cmd/Ctrl+Z</strong> undo
              </li>
              <li>
                <strong>Delete/Backspace</strong> remove
              </li>
              <li>
                <strong>Arrow Keys</strong> move shape
              </li>
              <li>
                <strong>Shift+Arrow</strong> move 10px
              </li>
              <li>
                <strong>Shift/Cmd+Click</strong> multi-select
              </li>
            </ul>
          </div>
        )}
      </div>
      <div className="panel-content">
        {effectiveActiveTab === "properties" && (
          <ShapeProperties
            selectedShape={selectedShape}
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
            customShapes={customShapes}
            saveCustomShape={saveCustomShape}
            addCustomShape={addCustomShape}
            deleteCustomShape={deleteCustomShape}
          />
        )}
        {effectiveActiveTab === "actions" && <ShapeActions />}
      </div>
    </div>
  );
}

export default PropertiesPanel;
