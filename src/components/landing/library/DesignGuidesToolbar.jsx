import { useNavigate } from "react-router-dom";

function DesignGuidesToolbar() {
  const navigate = useNavigate();

  return (
    <div className="mb-6 flex flex-wrap items-center justify-end gap-4">
      <div className="flex flex-wrap gap-4">
        <button type="button" className="btn-nav-blue" onClick={() => navigate("/")}>
          Home Page
        </button>
         <button type="button" className="btn-nav-blue" onClick={() => navigate("/references")}>
          Fabric Calculator
        </button>
         <button type="button" className="btn-nav-blue" onClick={() => navigate("/block-editor")}>
          Block Design Canvas
        </button>
         <button type="button" className="btn-nav-blue" onClick={() => navigate("/quilt-editor")}>
          Quilt Design Canvas
        </button>
      </div>
    </div>
  );
}

export default DesignGuidesToolbar;
