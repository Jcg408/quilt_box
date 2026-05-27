import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchDesigns } from "../api/designsApi.js";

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

  return (
    <section className="design-list-section" id="library">
      <div className="design-list-header">
        <div>
          <h2>Saved Quilt Blocks</h2>
          <p className="design-list-copy">Browse your saved block designs.</p>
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
                  onClick={() => handleEditDesign(design.id)}
                >
                  Edit Design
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
