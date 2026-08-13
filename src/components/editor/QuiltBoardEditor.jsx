import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuiltBoardEditor } from "../../hooks/useQuiltBoardEditor.js";
import { useQuiltBoardSave } from "../../hooks/useQuiltBoardSave.js";
import { EditorProvider } from "../../contexts/EditorContext.jsx";
import QuiltBoardCanvas from "./QuiltBoardCanvas.jsx";
import QuiltBoardSidebar from "./QuiltBoardSidebar.jsx";
import BoardHeaderControls from "./BoardHeaderControls.jsx";
import CreateDesignForm from "./CreateDesignForm";
import "../../styles/QuiltEditor.css";

export default function QuiltBoardEditor() {
  const stageRef = useRef(null);
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(0.5);

  const handleZoomIn = () =>
    setZoomLevel((current) => Math.min(2, current + 0.25));
  const handleZoomOut = () =>
    setZoomLevel((current) => Math.max(0.25, current - 0.25));

  const galleryItems = [
    { id: "square", label: "Square Block" },
    { id: "triangle", label: "Triangle Block" },
    { id: "hexagon", label: "Hexagon Block" },
  ];

  const {
    board,
    boardWidthInches,
    boardHeightInches,
    minBoardSize,
    maxBoardSize,
    gridMode,
    snapToGrid,
    showCenterGuides,
    handleWidthChange,
    handleHeightChange,
    cycleGridMode,
    toggleSnapToGrid,
    toggleCenterGuides,
  } = useQuiltBoardEditor(stageRef);

  const {
    formValues,
    setFormValues,
    isSaveFormOpen,
    openSaveForm,
    closeSaveForm,
    isSaving: isSaveDesignSaving,
    saveMessage,
    validationErrors,
    isSaveFormValid,
    saveDesign,
    hasPlacedBlocks,
  } = useQuiltBoardSave(stageRef, board);

  const editorContextValue = useMemo(
    () => ({
      board,
      boardWidthInches,
      boardHeightInches,
      minBoardSize,
      maxBoardSize,
      gridMode,
      snapToGrid,
      showCenterGuides,
      handleWidthChange,
      handleHeightChange,
      cycleGridMode,
      toggleSnapToGrid,
      toggleCenterGuides,
    }),
    [
      board,
      boardWidthInches,
      boardHeightInches,
      minBoardSize,
      maxBoardSize,
      gridMode,
      snapToGrid,
      showCenterGuides,
      handleWidthChange,
      handleHeightChange,
      cycleGridMode,
      toggleSnapToGrid,
      toggleCenterGuides,
    ],
  );

  return (
    <EditorProvider value={editorContextValue}>
      <div className="editor-container">
        <div className="editor-topbar">
          <div className="flex flex-wrap items-center justify-between gap-5 sm:gap-4 bg-white sm:py-4 m-auto w-full">
            <div className="flex flex-col">
              <p className="text-md sm:text-2xl font-semibold text-theme-blue">
                Quilt Board Editor
              </p>
              <p className="text-sm text-slate-600">
                Design a quilt layout using finished blocks and board
                dimensions.
              </p>
            </div>

            <BoardHeaderControls
              controlsId="quilt-board-header-controls"
              isOpen={isOpen}
              onToggleOpen={() => setIsOpen((current) => !current)}
              homeLink="/"
              galleryLink="/quilt-designs"
              galleryLabel="Quilt Gallery"
              galleryItems={galleryItems}
              galleryButtonLabel="Blocks"
              additionalButtons={
                <button
                  type="button"
                  className={
                    isSaveDesignSaving || !hasPlacedBlocks
                      ? "btn-save-disabled"
                      : "btn-nav-blue"
                  }
                  onClick={openSaveForm}
                  disabled={isSaveDesignSaving || !hasPlacedBlocks}
                  title={
                    hasPlacedBlocks
                      ? "Save current quilt design"
                      : "Add at least one block before saving"
                  }
                >
                  {isSaveDesignSaving ? "Saving…" : "Save Design"}
                </button>
              }
              gridMode={gridMode}
              snapToGrid={snapToGrid}
              showCenterGuides={showCenterGuides}
              onGridModeToggle={cycleGridMode}
              onSnapToggle={toggleSnapToGrid}
              onToggleCenterGuides={toggleCenterGuides}
              onZoomIn={handleZoomIn}
              onZoomOut={handleZoomOut}
              widthLabel="Width"
              heightLabel="Length"
              widthValue={boardWidthInches}
              heightValue={boardHeightInches}
              minValue={minBoardSize}
              maxValue={maxBoardSize}
              onWidthChange={handleWidthChange}
              onHeightChange={handleHeightChange}
            />
          </div>
        </div>

        <div className="editor-main grid gap-6 lg:grid-cols-[1.5fr_380px] xl:grid-cols-[2fr_400px] px-4 pb-16 sm:px-8">
          <QuiltBoardCanvas stageRef={stageRef} zoomLevel={zoomLevel} />
          <QuiltBoardSidebar />
        </div>

        {isSaveFormOpen && (
          <CreateDesignForm
            values={formValues}
            onChange={setFormValues}
            onSubmit={async (values) => {
              try {
                await saveDesign(values);
                closeSaveForm();
                navigate("/quilt-designs");
              } catch {
                // keep the modal open for errors
              }
            }}
            onClose={closeSaveForm}
            isSaving={isSaveDesignSaving}
            isValid={isSaveFormValid}
            validationErrors={validationErrors}
            errorMessage={
              saveMessage?.startsWith("Save failed") ? saveMessage : null
            }
          />
        )}
      </div>
    </EditorProvider>
  );
}
