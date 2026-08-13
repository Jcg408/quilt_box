import Tooltip from "../ui/Tooltip.jsx";
import pencilIcon from "../../svgs/pencil.svg";
import trashIcon from "../../svgs/trash.svg";
import downloadIcon from "../../svgs/download.svg";

function QuiltDesignList({
  quilts,
  loading,
  error,
  onEdit,
  onDelete,
  onDownload,
}) {
  return (
    <section className="bg-theme-background py-16 px-8" id="quilt-gallery">
      {loading && (
        <div className="mx-auto mb-6 max-w-2xl rounded-3xl border border-slate-200 bg-slate-50 p-12 text-center text-slate-600">
          Loading quilt designs…
        </div>
      )}

      {error && (
        <div className="mx-auto mb-6 max-w-2xl rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {!loading && !error && quilts.length === 0 && (
        <div className="mx-auto mb-6 rounded-3xl border border-slate-200 bg-slate-50 p-12 text-center text-slate-600">
          <p className="mb-3 text-lg font-semibold text-slate-900">
            No quilt designs yet
          </p>
          <p className="text-sm text-slate-600">
            Click Add Quilt Design to create your first project entry.
          </p>
        </div>
      )}

      <div className="mx-auto grid w-full max-w-screen-2xl grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 px-4 sm:px-6">
        {quilts.map((quilt) => {
          const imageUrl =
            quilt?.image_url ||
            quilt?.thumbnail?.url ||
            quilt?.thumbnail_url ||
            null;

          return (
            <div
              key={quilt.id}
              className="flex min-h-full flex-col overflow-hidden rounded-[18px] bg-white shadow-[0_12px_30px_rgba(48,79,130,0.08)]"
            >
              <div className="flex min-h-[11rem] items-center justify-center overflow-hidden bg-slate-50">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={`${quilt.name || "Untitled Quilt"} thumbnail`}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="grid h-44 w-full place-items-center text-[#475569] tracking-[0.08em]">
                    <span>No image</span>
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col gap-4 p-6">
                <div className="mb-2 flex flex-wrap items-baseline justify-between gap-3">
                  <h3 className="text-xl font-semibold text-theme-blue">
                    {quilt.name || "Untitled Quilt"}
                  </h3>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-normal text-slate-500">
                    {quilt.status || "Not specified"}
                  </span>
                </div>

                <div className="text-sm leading-[1.8] text-[#475569]">
                  <p className="font-semibold text-theme-blue">Construction</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {quilt.construction?.top && (
                      <div>
                        <p className="text-[0.65rem] uppercase tracking-[0.16em] text-theme-blue">
                          Top
                        </p>
                        <p className="text-sm text-slate-700">
                          {quilt.construction.top}
                        </p>
                      </div>
                    )}
                    {quilt.construction?.filler && (
                      <div>
                        <p className="text-[0.65rem] uppercase tracking-[0.16em] text-theme-blue">
                          Filler
                        </p>
                        <p className="text-sm text-slate-700">
                          {quilt.construction.filler}
                        </p>
                      </div>
                    )}
                    {quilt.construction?.bottom && (
                      <div>
                        <p className="text-[0.65rem] uppercase tracking-[0.16em] text-theme-blue">
                          Bottom
                        </p>
                        <p className="text-sm text-slate-700">
                          {quilt.construction.bottom}
                        </p>
                      </div>
                    )}
                    {quilt.quilting && (
                      <div>
                        <p className="text-[0.65rem] uppercase tracking-[0.16em] text-theme-blue">
                          Quilting
                        </p>
                        <p className="text-sm text-slate-700">
                          {quilt.quilting}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 text-sm text-theme-blue">
                  {quilt.designed_by && (
                    <div>
                      <p className="uppercase tracking-normal text-theme-blue text-[0.65rem]">
                        Designed by
                      </p>
                      <p className="mt-1 text-sm text-slate-700">
                        {quilt.designed_by}
                      </p>
                    </div>
                  )}
                  {quilt.created_by && (
                    <div>
                      <p className="uppercase tracking-normal text-theme-blue text-[0.65rem]">
                        Created by
                      </p>
                      <p className="mt-1 text-sm text-slate-700">
                        {quilt.created_by}
                      </p>
                    </div>
                  )}
                </div>

                {quilt.notes && (
                  <div>
                    <p className="mt-2 text-[0.65rem] uppercase tracking-normal text-theme-blue">
                      Notes
                    </p>
                    <p className="mt-1 text-sm leading-5 text-slate-700 line-clamp-3">
                      {quilt.notes}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 pb-4 pt-3">
                <Tooltip label="Edit" position="top">
                  <button
                    type="button"
                    className="btn-small-icon"
                    aria-label="Edit quilt design"
                    onClick={() => onEdit(quilt)}
                  >
                    <img src={pencilIcon} alt="Edit" className="h-4 w-4" />
                  </button>
                </Tooltip>
                <Tooltip label="Delete" position="top">
                  <button
                    type="button"
                    className="btn-small-icon"
                    aria-label="Delete quilt design"
                    onClick={() => onDelete(quilt)}
                  >
                    <img src={trashIcon} alt="Delete" className="h-4 w-4" />
                  </button>
                </Tooltip>
                <Tooltip label="Download" position="top">
                  <button
                    type="button"
                    className="btn-small-icon"
                    aria-label="Download quilt design"
                    onClick={() => onDownload(quilt)}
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

export default QuiltDesignList;
