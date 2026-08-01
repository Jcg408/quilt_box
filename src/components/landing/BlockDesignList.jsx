import { useNavigate } from "react-router-dom";
import { useDesignGallery } from "../../hooks/useDesignGallery.js";
import Tooltip from "../ui/Tooltip.jsx";
import pencilIcon from "../../svgs/pencil.svg";
import trashIcon from "../../svgs/trash.svg";
import downloadIcon from "../../svgs/download.svg";

function BlockDesignList() {
  const navigate = useNavigate();
  const { designs, loading, error, handleDeleteDesign, handleDownloadDesign } =
    useDesignGallery();

  const handleEditDesign = (designId) => {
    navigate(`/editor/${designId}`);
  };

  return (
    <section className="bg-theme-background py-16 px-8" id="library">
      <div className="mx-auto mb-8 flex w-full max-w-screen-2xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
        <div>
          <h2 className="text-[2rem] font-semibold text-theme-blue">
            Block Design Gallery
          </h2>
          <p className="max-w-2xl text-[#4b5f7a] leading-[1.7]">
            Browse your saved block designs.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className="rounded-[10px] bg-theme-blue px-4 py-3 font-bold text-white text-sm hover:bg-hover-blue"
            onClick={() => navigate("/")}
          >
            Home Page
          </button>
          <button
            type="button"
            className="rounded-[10px] bg-theme-blue px-4 py-3 font-bold text-white text-sm hover:bg-hover-blue"
            onClick={() => navigate("/editor")}
          >
            Block Design Canvas
          </button>
        </div>
      </div>

      {loading && (
        <p className="mx-auto mb-6 max-w-250 text-[#334155] text-base">
          Loading saved designs…
        </p>
      )}
      {error && (
        <p className="mx-auto mb-6 max-w-250 text-[#9b2c2c] text-base">
          {error}
        </p>
      )}

      {!loading && !error && designs.length === 0 && (
        <p className="mx-auto mb-6 max-w-300 text-[#334155] text-base">
          No saved designs yet.
        </p>
      )}

      <div className="mx-auto grid w-full max-w-screen-2xl grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 px-4 sm:px-6">
        {designs.map((design) => {
          const thumbnailUrl =
            design?.thumbnail?.url || design?.thumbnail_url || null;

          return (
            <div
              key={design.id}
              className="flex min-h-full flex-col overflow-hidden rounded-[18px] bg-white shadow-[0_12px_30px_rgba(48,79,130,0.08)]"
            >
              <div className="flex min-h-45 items-center justify-center overflow-hidden">
                {thumbnailUrl ? (
                  <img
                    src={thumbnailUrl}
                    alt={`${design.name} thumbnail`}
                    loading="lazy"
                    className="h-45 w-full object-contain mt-2"
                  />
                ) : (
                  <div className="grid h-45 w-full place-items-center text-[#475569]tracking-[0.08em]">
                    <span>Image</span>
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col gap-4 p-6">
                <h3 className="text-xl font-semibold text-theme-blue">
                  {design.name || "Untitled Design"}
                </h3>
                <p className="text-sm leading-[1.8] text-[#475569]">
                  {design.description || "No description provided."}
                </p>
                <p className="text-sm leading-[1.6] text-[#475569]">
                  <strong>Notes:</strong> {design.notes || "No notes provided."}
                </p>
              </div>

              <div className="mt-auto flex items-center justify-end gap-2 px-6 pb-4">
                <Tooltip label="Edit" position="top">
                  <button
                    type="button"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/70 bg-transparent text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                    aria-label="Edit block design"
                    onClick={() => handleEditDesign(design.id)}
                  >
                    <img src={pencilIcon} alt="Edit" className="h-4 w-4" />
                  </button>
                </Tooltip>
                <Tooltip label="Delete" position="top">
                  <button
                    type="button"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/70 bg-transparent text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                    aria-label="Delete block design"
                    onClick={() => handleDeleteDesign(design.id)}
                  >
                    <img src={trashIcon} alt="Delete" className="h-4 w-4" />
                  </button>
                </Tooltip>
                <Tooltip label="Download" position="top">
                  <button
                    type="button"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/70 text-slate-700 transition hover:bg-slate-100"
                    aria-label="Download block design"
                    onClick={() => handleDownloadDesign(design)}
                  >
                    <img
                      src={downloadIcon}
                      alt="Download"
                      className="h-4 w-4"
                    />
                  </button>
                </Tooltip>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default BlockDesignList;
