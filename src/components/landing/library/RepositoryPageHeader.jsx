import { useNavigate } from "react-router-dom";

function RepositoryPageHeader() {
  const navigate = useNavigate();

  return (
    <div className="mb-6 flex justify-end gap-4">
      <button type="button" className="btn-nav-blue" onClick={() => navigate("/")}>
        Home Page
      </button>
    </div>
  );
}

export default RepositoryPageHeader;
