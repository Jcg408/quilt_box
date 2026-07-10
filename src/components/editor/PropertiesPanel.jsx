import { useState } from "react";
import { useColorManagement } from "../../hooks/useColorManagement.js";
import { useShapeDimensions } from "../../hooks/useShapeDimensions.js";
import { useImportImages } from "../../hooks/useImportImages.js";
import PanelNavigation from "./PanelNavigation.jsx";
import ShapeActions from "./ShapeActions.jsx";
import ShapeProperties from "./ShapeProperties.jsx";
import "../../styles/PropertiesPanel.css";

function PropertiesPanel({
  selectedShape,
  selectedCount,
  pathEditMode,
  pathAddMode,
  onUpdateShape,
  onUndo,
  onCopy,
  onPaste,
  onDelete,
  onBringToFront,
  onSendToBack,
  onBringForward,
  onSendBackward,
  onFlipHorizontal,
  onFlipVertical,
  onTogglePathEdit,
  onAddPath,
  canUndo,
  canPaste,
  fillDragMode,
  onToggleFillDragMode,
}) {
  const [activeTab, setActiveTab] = useState(null);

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

  return (
    <div className="properties-panel">
      <h3>Shape Editor</h3>
      <PanelNavigation activeTab={activeTab} onTabChange={setActiveTab} />
      <div className="panel-content">
        {activeTab === "properties" && (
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
            width={width}
            height={height}
            radius={radius}
            handleWidthChange={handleWidthChange}
            handleHeightChange={handleHeightChange}
            handleRadiusChange={handleRadiusChange}
            swatches={swatches}
            swatchesLoading={swatchesLoading}
            swatchesError={swatchesError}
            fillDragMode={fillDragMode}
            onToggleFillDragMode={onToggleFillDragMode}
            onUpdateShape={onUpdateShape}
          />
        )}
        {activeTab === "actions" && (
          <ShapeActions
            selectedCount={selectedCount}
            selectedShape={selectedShape}
            pathEditMode={pathEditMode}
            pathAddMode={pathAddMode}
            canUndo={canUndo}
            canPaste={canPaste}
            onUndo={onUndo}
            onCopy={onCopy}
            onPaste={onPaste}
            onDelete={onDelete}
            onFlipHorizontal={onFlipHorizontal}
            onFlipVertical={onFlipVertical}
            onBringToFront={onBringToFront}
            onSendToBack={onSendToBack}
            onBringForward={onBringForward}
            onSendBackward={onSendBackward}
            onTogglePathEdit={onTogglePathEdit}
            onAddPath={onAddPath}
          />
        )}
      </div>
      <div className="shortcuts-section">
        <h4>Quick Reference</h4>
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
        <p className="seam-note">
          <em>Note: Seam allowance not added to shapes.</em>
        </p>
      </div>
    </div>
  );
}

export default PropertiesPanel;
