import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { deleteDesign, fetchDesigns } from "../../api/designsApi.js";

function BlockDesignList() {
  const navigate = useNavigate();
  const [designs, setDesigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    const loadDesigns = async () => {
      setLoading(true);
      setError(null);

      try {
        const data = await fetchDesigns();
        if (active) {
          setDesigns(data);
        }
      } catch (fetchError) {
        if (active) {
          setError(fetchError.message || "Failed to load designs.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadDesigns();

    return () => {
      active = false;
    };
  }, []);

  const handleEditDesign = (designId) => {
    navigate(`/editor/${designId}`);
  };

  const handleDeleteDesign = async (designId) => {
    const confirmed = window.confirm(
      "This action is irreversible. Are you sure you want to delete?",
    );
    if (!confirmed) return;

    setError(null);

    try {
      await deleteDesign(designId);
      setDesigns((current) =>
        current.filter((design) => design.id !== designId),
      );
    } catch (deleteError) {
      setError(deleteError.message || "Failed to delete design.");
    }
  };

  return (
    <section className="bg-[#eef6fb] py-16 px-8" id="library">
      <div className="mx-auto mb-8 flex max-w-300 flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-[2.5rem] font-semibold text-theme-blue">
            Saved Quilt Blocks
          </h2>
          <p className="max-w-180 text-[#4b5f7a] leading-[1.7]">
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
            Quilt Block Canvas
          </button>
        </div>{" "}
      </div>

      {loading && (
        <p className="mx-auto mb-6 max-w-300 text-[#334155] text-base">
          Loading saved designs…
        </p>
      )}
      {error && (
        <p className="mx-auto mb-6 max-w-300 text-[#9b2c2c] text-base">
          {error}
        </p>
      )}

      {!loading && !error && designs.length === 0 && (
        <p className="mx-auto mb-6 max-w-300 text-[#334155] text-base">
          No saved designs yet.
        </p>
      )}

      <div className="mx-auto grid w-full max-w-300 grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-6">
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
                    className="h-45 w-full object-cover"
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
                <p className="text-sm leading-[1.7] text-[#475569]">
                  {design.description || "No description provided."}
                </p>
                <p className="text-sm leading-[1.7] text-[#475569]">
                  <strong>Notes:</strong> {design.notes || "No notes provided."}
                </p>
              </div>

              <div className="flex gap-3 px-6 pb-6">
                <button
                  type="button"
                  className="flex-1 rounded-[10px] bg-theme-blue px-3 py-2 font-bold text-white text-sm hover:bg-hover-blue"
                  onClick={() => handleEditDesign(design.id)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="flex-1 rounded-[10px] bg-theme-red px-4 py-2 font-bold text-white text-sm hover:-translate-y-0.5 hover:bg-hover-red"
                  onClick={() => handleDeleteDesign(design.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default BlockDesignList;
