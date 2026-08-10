import { useState } from "react";
import { Link } from "react-router-dom";
import { useColorManagement } from "../../hooks/useColorManagement.js";
import { useShapeDimensions } from "../../hooks/useShapeDimensions.js";
import { useImportImages } from "../../hooks/useImportImages.js";
import { useEditorContext } from "../../contexts/EditorContext.jsx";
import PanelNavigation from "./PanelNavigation.jsx";
import ShapeActions from "./ShapeActions.jsx";
import ShapeProperties from "./ShapeProperties.jsx";

function PropertiesPanel() {
  const [activeTab, setActiveTab] = useState("properties");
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
    <div className="flex min-w-full max-w-full flex-col rounded-3xl bg-white p-5 border border-slate-200 md:min-w-[330px] md:max-w-[320px] md:border-l md:border-t-0 md:p-5">
      <div className="mb-4 space-y-4">
        <div className="flex justify-center">
          <h3 className="sm:mb-2 text-center text-sm sm:text-xl font-semibold text-theme-blue underline">
            Shape Editor
          </h3>
        </div>
        <div className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-theme-blue">
          <p className="mb-2 text-sm font-semibold text-theme-blue">
            Create a custom shape using Shape Properties & Shape Actions.
          </p>
          <p className="text-slate-700">
            For customization tips and guides, visit{" "}
            <Link
              to="/library/how-to"
              className="inline-block text-theme-blue font-semibold hover:text-hover-blue underline"
            >
              How To create a custom shape
            </Link>{" "}
            in the How To section.
          </p>
        </div>
        <PanelNavigation
          activeTab={effectiveActiveTab}
          onTabChange={setActiveTab}
          disabled={!selectedShape}
        />
      </div>
      <div className="flex-1 overflow-y-auto overflow-x-visible">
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
