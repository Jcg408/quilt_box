import pencilIcon from "../../svgs/pencil.svg";
import trashIcon from "../../svgs/trash.svg";

function FabricSwatchCard({ swatch, onEdit, onDelete }) {
  return (
    <article className="group flex flex-col gap-3 rounded-[20px] border border-slate-200 bg-white p-3 shadow-sm shadow-slate-200/50 md:flex-row md:gap-4">
      <div className="overflow-hidden rounded-3xl bg-slate-100 md:h-27 md:min-w-27 md:max-w-27">
        {swatch.image_url ? (
          <img
            src={swatch.image_url}
            alt={swatch.name || "Fabric swatch"}
            className="h-27 w-27 object-cover"
          />
        ) : (
          <div className="flex h-27 w-27 items-center justify-center text-xs text-slate-500">
            No image
          </div>
        )}
      </div>

      <div className="flex-1 text-sm text-slate-700">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="mb-1 text-base font-semibold text-slate-900 truncate">
              {swatch.name || "Untitled Fabric"}
            </h3>
            {swatch.description ? (
              <p className="line-clamp-3 text-sm leading-5 text-slate-600">
                {swatch.description}
              </p>
            ) : (
              <p className="text-sm leading-5 text-slate-500">
                No description provided.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 transition duration-200">
            {swatch.download_url && (
              <a
                href={swatch.download_url}
                download={
                  swatch.name
                    ? `${swatch.name.replace(/[^a-zA-Z0-9_.-]/g, "-")}.png`
                    : "fabric-image.png"
                }
                className="rounded-2xl border border-slate-200/70 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Download Image
              </a>
            )}
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex h-9 w-9 items-center justify-center rounded-2xl border border-slate-200/70 bg-transparent text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
              aria-label="Edit fabric swatch"
            >
              <img src={pencilIcon} alt="Edit" className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onDelete}
              className="inline-flex h-9 w-9 items-center justify-center rounded-2xl border border-slate-200/70 bg-transparent text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
              aria-label="Delete fabric swatch"
            >
              <img src={trashIcon} alt="Delete" className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {swatch.metadata && Object.keys(swatch.metadata).length > 0 && (
          <div className="flex flex-wrap gap-2">
            {Object.entries(swatch.metadata).map(([key, value]) => (
              <span
                key={key}
                className="rounded-full border border-slate-200 bg-slate-100 px-2 py-1 text-[11px] text-slate-600"
              >
                {key}: {String(value)}
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

export default FabricSwatchCard;
