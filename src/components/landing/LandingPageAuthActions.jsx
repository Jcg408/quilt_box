import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.jsx";

function LandingPageAuthActions({ onOpenAuthDialog }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  if (user) {
    return (
      <>
       <button
          className="rounded-xl border bg-[#126187] mx-2  px-4 py-2 text-md font-semibold text-white transition hover:bg-theme-blue hover:text-white"
          onClick={() => navigate("/demo-quiltbox")}
        >
          Share Feedback
        </button>
        <button
          className="rounded-xl border-2 border-theme-blue/40 sm:border-theme-blue/60 bg-transparent px-4 py-2 mx-2 text-sm font-semibold text-theme-blue transition hover:bg-theme-blue hover:text-white"
          onClick={handleLogout}
        >
          Log Out
        </button>
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br from-theme-blue to-theme-medium-blue text-sm font-semibold text-white">
          {user.first_initial + user.last_initial ||
            user.email?.charAt(0) ||
            "U"}
        </div>
      </>
    );
  }

  return (
    <>
      <button
        className="rounded-2xl border-2 border-theme-blue bg-transparent px-4 py-2 text-sm font-semibold text-theme-blue transition hover:bg-theme-blue hover:text-white"
        onClick={() => onOpenAuthDialog("signup")}
      >
        Sign Up
      </button>
      <button
        className="rounded-2xl border-2 border-theme-blue bg-transparent px-4 py-2 text-sm font-semibold text-theme-blue transition hover:bg-theme-blue hover:text-white"
        onClick={() => onOpenAuthDialog("login")}
      >
        Login
      </button>
    </>
  );
}

export default LandingPageAuthActions;
