function FabricSwatchCard({ swatch }) {
  return (
    <article className="flex flex-col gap-3 rounded-[20px] border border-slate-200 bg-white p-3 shadow-sm shadow-slate-200/50 md:flex-row md:gap-4">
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
        <div className="mb-3">
          <h3 className="mb-1 text-base font-semibold text-slate-900">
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
