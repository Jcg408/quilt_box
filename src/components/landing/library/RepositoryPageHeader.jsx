import { useNavigate } from "react-router-dom";

function RepositoryPageHeader() {
  const navigate = useNavigate();

  return (
    <div className="mb-6 flex justify-between gap-4">
      <h2 className="text-2xl font-semibold text-theme-blue">Reference Material</h2>
      <button type="button" className="btn-nav-blue" onClick={() => navigate("/")}>
        Home Page
      </button>
    </div>
  );
}

export default RepositoryPageHeader;
