import { useEffect, useState } from "react";
import { fetchDesigns, fetchDesign } from "../api/designsApi.js";

function BlockDesignList({ onFetchDesign }) {
  const [designs, setDesigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [fetchingId, setFetchingId] = useState(null);
  const [fetchedId, setFetchedId] = useState(null);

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

  const handleFetchDesign = async (designId) => {
    setFetchingId(designId);
    setFetchedId(null);
    setError(null);

    try {
      const design = await fetchDesign(designId);
      setFetchedId(designId);
      if (onFetchDesign) {
        onFetchDesign(design);
      } else {
        console.log("Fetched design:", design);
      }
    } catch (fetchError) {
      setError(fetchError.message || "Unable to fetch design.");
    } finally {
      setFetchingId(null);
    }
  };

  return (
    <section className="design-list-section" id="library">
      <div className="design-list-header">
        <div>
          <h2>Saved Quilt Blocks</h2>
          <p className="design-list-copy">
            Browse the saved block designs in your library and fetch one to open
            it for editing.
          </p>
        </div>
      </div>

      {loading && <p className="design-list-status">Loading saved designs…</p>}
      {error && <p className="design-list-error">{error}</p>}

      {!loading && !error && designs.length === 0 && (
        <p className="design-list-status">No saved designs yet.</p>
      )}

      <div className="design-card-grid">
        {designs.map((design) => {
          const thumbnailUrl =
            design?.thumbnail?.url || design?.thumbnail_url || null;
          const isFetching = fetchingId === design.id;
          const isFetched = fetchedId === design.id;

          return (
            <article key={design.id} className="design-card">
              <div className="design-card-image">
                {thumbnailUrl ? (
                  <img
                    src={thumbnailUrl}
                    alt={`${design.name} thumbnail`}
                    loading="lazy"
                  />
                ) : (
                  <div className="design-card-placeholder">
                    <span>Thumbnail</span>
                  </div>
                )}
              </div>

              <div className="design-card-content">
                <h3>{design.name || "Untitled Design"}</h3>
                <p className="design-card-description">
                  {design.description || "No description provided."}
                </p>
                <p className="design-card-notes">
                  <strong>Notes:</strong> {design.notes || "No notes yet."}
                </p>
              </div>

              <div className="design-card-actions">
                <button
                  type="button"
                  className="design-card-button"
                  onClick={() => handleFetchDesign(design.id)}
                  disabled={isFetching}
                >
                  {isFetching
                    ? "Fetching…"
                    : isFetched
                      ? "Fetched"
                      : "Fetch design"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default BlockDesignList;
