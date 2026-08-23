import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.jsx";
import QuiltDesignList from "./QuiltDesignList";

function QuiltDesignsPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="app">
        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-16">
          <p className="rounded-3xl bg-white px-8 py-6 text-center text-lg font-medium text-slate-700 shadow-lg shadow-slate-200/70">
            Checking login status…
          </p>
        </main>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="app">
        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-16">
          <div className="w-full max-w-lg rounded-[28px] border border-slate-200 bg-white p-10 text-center shadow-2xl shadow-slate-200/60">
            <h2 className="mb-4 text-3xl font-semibold text-slate-900">
              Please log in to view your designs
            </h2>
            <p className="mb-8 text-slate-600">
              Designs are scoped to your account for privacy and editing.
            </p>
            <button
              type="button"
              className="rounded-2xl bg-theme-blue px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#09537b]"
              onClick={() => navigate("/")}
            >
              Go to Login
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="app">
      <main>
        <QuiltDesignList />
      </main>
    </div>
  );
}

export default QuiltDesignsPage;
