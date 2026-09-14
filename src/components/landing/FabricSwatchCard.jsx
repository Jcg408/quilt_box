import Tooltip from "../ui/Tooltip.jsx";
import downloadIcon from "../../svgs/download.svg";
import trashIcon from "../../svgs/trash.svg";

function FabricSwatchCard({ swatch, onDelete }) {
  return (
    <article className="flex flex-wrap gap-1 sm:gap-3 md:flex-row md:gap-4 rounded-xl border border-slate-200 bg-white p-3 shadow-sm shadow-slate-200/50 ">
      <div className="rounded-xl bg-slate-100 w-fit h-fit md:h-27 md:max-w-27">
        {swatch.image_url ? (
          <img
            src={swatch.image_url}
            alt={swatch.name || "Fabric swatch"}
            className="h-23 md:h-27 w-23 md:w-27 object-cover"
          />
        ) : (
          <div className="flex h-27 w-27 items-center justify-center text-xs text-slate-500">
            No image
          </div>
        )}
      </div>

      <div className="flex-1 text-sm text-slate-700">
        <div className="sm:flex items-start justify-between gap-3">
          <div className="min-w-10 w-fit ">
            <h3 className="sm:mb-1 text-sm font-semibold text-slate-900 truncate">
              {swatch.name || "Untitled Fabric"}
            </h3>
            {swatch.description ? (
              <p className="flex sm:inline-flex text-xs md:text-sm text-slate-600 line-clamp-2">
                {swatch.description}
              </p>
            ) : (
              <p className="text-sm leading-5 text-slate-500">No description provided.</p>
            )}
          </div>
        </div>
        {swatch.metadata && Object.keys(swatch.metadata).length > 0 && (
          <div className="flex flex-wrap gap-1">
            {Object.entries(swatch.metadata).map(([key, value]) => (
              <span
                key={key}
                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] text-slate-600 line-clamp-1"
              >
                {key}: {String(value)}
              </span>
            ))}
          </div>
        )}
      </div>
        <div className="flex-wrap sm:inline-flex items-center md:gap-2 transition duration-200">
          <Tooltip label="Delete" position="top">
            <button
              type="button"
              onClick={onDelete}
              className="btn-icon-action"
              aria-label="Delete fabric swatch"
            >
              <img src={trashIcon} alt="Delete" className="h-3.5 w-3.5" />
            </button>
          </Tooltip>
          {swatch.download_url && (
            <Tooltip label="Download" position="top">
              <a
                href={swatch.download_url}
                download={
                  swatch.name
                    ? `${swatch.name.replace(/[^a-zA-Z0-9_.-]/g, "-")}.png`
                    : "fabric-image.png"
                }
                className="btn-icon-action"
                aria-label="Download fabric image"
              >
                <img src={downloadIcon} alt="Download" className="h-4 w-4" />
              </a>
            </Tooltip>
          )}
      </div>
    </article>
  );
}

export default FabricSwatchCard;
