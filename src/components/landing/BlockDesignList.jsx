import { useNavigate } from "react-router-dom";
import { useDesignGallery } from "../../hooks/useDesignGallery.js";
import Tooltip from "../ui/Tooltip.jsx";
import pencilIcon from "../../svgs/pencil.svg";
import trashIcon from "../../svgs/trash.svg";
import downloadIcon from "../../svgs/download.svg";
import duplicateIcon from "../../svgs/duplicate.svg";

function BlockDesignList() {
  const navigate = useNavigate();
  const { designs, loading, error, handleDeleteDesign, handleDuplicateDesign, handleDownloadDesign } = useDesignGallery();

  const handleEditDesign = (designId) => {
    navigate(`/block-editor/${designId}`);
  };

  return (
    <div className="app">
      <main className="mx-auto my-16 max-w-screen-2xl px-4 sm:px-6 lg:px-8">
      <section className="bg-theme-background py-16 px-8" id="library">
        <div className="mx-auto mb-8 flex w-full max-w-screen-2xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <div>
            <h2 className="text-lg sm:text-3xl font-semibold text-theme-blue">Block Design Gallery</h2>
            <p className="text-sm sm:text-lg font-semibold max-w-2xl text-theme-blue leading-[1.7]">
              Browse your saved block designs.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn-nav-blue" onClick={() => navigate("/")}>
              Home Page
            </button>
            <button
              type="button"
              className="btn-nav-blue"
              onClick={() => navigate("/block-editor")}
            >
              Block Design Canvas
            </button>
            <button
              type="button"
              className="btn-nav-blue"
              onClick={() => navigate("/quilt-editor")}
            >
              Quilt Design Canvas
            </button>
          </div>
        </div>

        {loading && (
          <p className="mx-auto mb-6 max-w-250 text-[#334155] text-base">Loading saved designs…</p>
        )}
        {error && <p className="mx-auto mb-6 max-w-250 text-[#9b2c2c] text-base">{error}</p>}

        {!loading && !error && designs.length === 0 && (
          <p className="mx-auto mb-6 max-w-300 text-[#334155] text-base">No saved designs yet.</p>
        )}

        <div className="mx-auto w-fit sm:w-full max-w-screen-2xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 px-4 sm:px-6">
          {designs.map((design) => {
            const thumbnailUrl = design?.thumbnail?.url || design?.thumbnailUrl || null;

            return (
              <div
                key={design.id}
                className="flex max-h-110 flex-col overflow-hidden rounded-xl bg-white shadow-[0_12px_30px_rgba(48,79,130,0.08)]"
              >
                <div className="flex sm:min-h-45 items-center justify-center overflow-hidden">
                  {thumbnailUrl ? (
                    <img
                      src={thumbnailUrl}
                      alt={`${design.name} thumbnail`}
                      loading="lazy"
                      className="h-30 sm:h-45 w-60 object-contain mt-3"
                    />
                  ) : (
                    <div className="grid h-45 w-full place-items-center text-title-blue tracking-[0.08em]">
                      <span>Image</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col gap-4 p-6">
                  <h3 className="text-md sm:text-xl font-semibold text-theme-blue">
                    {design.name || "Untitled Design"}
                  </h3>
                  <p className="text-xs sm:text-sm leading-[1.8] text-title-blue">
                    {design.description || "No description provided."}
                  </p>
                  <p className="text-sm leading-[1.6] text-title-blue">
                    <strong>Notes:</strong> {design.notes || "No notes provided."}
                  </p>
                </div>

                <div className="mt-auto flex items-center justify-end gap-2 px-6 pb-4">
                  <Tooltip label="Edit" position="top">
                    <button
                      type="button"
                      className="btn-icon-action"
                      aria-label="Edit block design"
                      onClick={() => handleEditDesign(design.id)}
                    >
                      <img src={pencilIcon} alt="Edit" className="h-4 w-4" />
                    </button>
                  </Tooltip>
                  <Tooltip label="Duplicate" position="top">
                    <button
                      type="button"
                      className="btn-icon-action"
                      aria-label="Duplicate block design"
                      onClick={() => handleDuplicateDesign(design.id)}
                    >
                      <img src={duplicateIcon} alt="Duplicate" className="h-4 w-4" />
                    </button>
                  </Tooltip>
                  <Tooltip label="Delete" position="top">
                    <button
                      type="button"
                      className="btn-icon-action"
                      onClick={() => handleDeleteDesign(design.id)}
                    >
                      <img src={trashIcon} alt="Delete" className="h-4 w-4" />
                    </button>
                  </Tooltip>
                  <Tooltip label="Download" position="top">
                    <button
                      type="button"
                      className="btn-icon-action"
                      aria-label="Download block design"
                      onClick={() => handleDownloadDesign(design)}
                    >
                      <img src={downloadIcon} alt="Download" className="h-4 w-4" />
                    </button>
                  </Tooltip>
                </div>
              </div>
            );
          })}
        </div>
      </section>
      </main>
    </div>
  );
}

export default BlockDesignList;
