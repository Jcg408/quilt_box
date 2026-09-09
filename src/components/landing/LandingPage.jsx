import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import AuthDialog from "./AuthDialog.jsx";
import { updateCurrentUser } from "../../api/authApi.js";
import { useAuth } from "../../contexts/AuthContext.jsx";
import LandingPageAuthActions from "./LandingPageAuthActions.jsx";
import LibrarySelect from "./LibrarySelect.jsx";
import geometricIcon from "../../svgs/geometric.svg";
import saveFileIcon from "../../svgs/saveFile.svg";
import dragDropIcon from "../../svgs/dragDrop.svg";
import backgroundQuilt from "../../assets/background_quilt.png";
import FreehandCanvas from "../freehand/FreehandCanvas.jsx";

function LandingPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [isAuthDialogOpen, setIsAuthDialogOpen] = useState(false);
  const [hasVisitedEditor, setHasVisitedEditor] = useState(false);
  const navigate = useNavigate();
  const { user, refreshCurrentUser } = useAuth();

  useEffect(() => {
    setHasVisitedEditor(user?.metadata?.welcome_banner === true);
  }, [user]);

  const markEditorVisited = async () => {
    if (!user || hasVisitedEditor) {
      return;
    }

    await updateCurrentUser({ metadata: { welcome_banner: true } });
    await refreshCurrentUser();
  };

  useEffect(() => {
    return () => {
      if (user && !hasVisitedEditor) {
        void markEditorVisited();
      }
    };
  }, [user, hasVisitedEditor]);

  const currentDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const handleOpenAuthDialog = (mode) => {
    setAuthMode(mode);
    setIsAuthDialogOpen(true);
  };

  const features = [
    {
      title: "Design with Shapes",
      description:
        "Create stunning quilt patterns using various geometric shapes. Customize sizes and colors to bring your vision to life.",
      icon: (
        <img
          src={geometricIcon}
          alt="Design with Shapes"
          className="landing-icon"
        />
      ),
    },
    {
      title: "Save & Manage Projects",
      description:
        "Save your quilt ideas, edit them anytime, and organize your creative library. Import templates and images of fabric stashes.",
      icon: (
        <img src={saveFileIcon} alt="Save Project" className="landing-icon" />
      ),
    },
    {
      title: "Intuitive Drag & Drop",
      description:
        "Easily arrange your quilt blocks with drag-and-drop functionality. Position shapes, lines, and elements exactly where you want them with precision and ease.",
      icon: (
        <img src={dragDropIcon} alt="Drag and Drop" className="landing-icon" />
      ),
    },
  ];

  return (
    <div className="app">
      <header className="sticky top-0 z-50 bg-white shadow-sm">
        <div className="mx-auto flex max-w-350 items-center justify-between gap-4 px-4 py-3 md:px-6 md:py-4">
          <div className="flex items-center gap-2 sm:gap-3 text-xl sm:text-2xl font-bold text-theme-blue md:text-[2rem]">
            <span className="text-base sm:text-2xl md:text-3xl">🧵</span>
            <span>QuiltBox</span>
          </div>

          <div className="relative flex items-center gap-4">
            {user && (
              <div className="relative">
                <button
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl  bg-white text-2xl text-theme-blue transition hover:bg-slate-100 md:hidden"
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                  aria-label="Toggle menu"
                  aria-expanded={isMenuOpen}
                >
                  ☰
                </button>

                <nav
                  className={`absolute top-full mt-2 w-fit-content max-w-md rounded-xl bg-white/95 p-4 shadow-xl text-theme-blue transition-opacity duration-200 md:static md:mt-0 md:w-auto md:max-w-none md:border-none md:bg-transparent md:p-0 md:shadow-none ${
                    isMenuOpen
                      ? "opacity-100"
                      : "pointer-events-none opacity-0 md:pointer-events-auto md:opacity-100"
                  }`}
                >
                  <ul className="flex flex-col gap-3 text-sm sm:text-base text-theme-blue md:flex-row md:gap-8 md:items-center">
                    <li>
                      <Link
                        to="/block-editor"
                        className="font-medium cursor-default transition duration-200 ease-in-out hover:opacity-80"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        Block Design Editor
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/quilt-editor"
                        className="font-medium cursor-default transition duration-200 ease-in-out hover:opacity-80"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        Quilt Design Editor
                      </Link>
                    </li>
                    <li className="md:hidden">
                      <LibrarySelect
                        navigate={navigate}
                        setIsMenuOpen={setIsMenuOpen}
                      />
                    </li>
                    <li className="hidden md:block relative group">
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 font-medium transition duration-200 ease-in-out hover:opacity-80"
                      >
                        Library
                        <span
                          aria-hidden="true"
                          className="text-lg leading-none"
                        >
                          ▾
                        </span>
                      </button>
                      <ul className="invisible absolute left-0 top-full z-20 mt-2 min-w-48 rounded-2xl bg-white/95 border border-slate-200 p-3 text-sm text-theme-blue shadow-xl opacity-0 transition duration-200 ease-in-out group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                        <li>
                          <Link
                            to="/block-designs"
                            className="block rounded-xl px-3 py-2 text-sm font-medium transition hover:bg-slate-100"
                            onClick={() => setIsMenuOpen(false)}
                          >
                            Block Design Gallery
                          </Link>
                        </li>
                        <li>
                          <Link
                            to="/quilt-designs"
                            className="block rounded-xl px-3 py-2 text-sm font-medium transition hover:bg-slate-100"
                            onClick={() => setIsMenuOpen(false)}
                          >
                            Quilt Design Gallery
                          </Link>
                        </li>
                        <li>
                          <Link
                            to="/library/fabric-calculator"
                            className="block rounded-xl px-3 py-2 text-sm font-medium transition hover:bg-slate-100"
                            onClick={() => setIsMenuOpen(false)}
                          >
                            Fabric Calculator
                          </Link>
                        </li>
                        <li>
                          <Link
                            to="/library/fabric-swatches"
                            className="block rounded-xl px-3 py-2 text-sm font-medium transition hover:bg-slate-100"
                            onClick={() => setIsMenuOpen(false)}
                          >
                            Fabric Samples
                          </Link>
                        </li>

                         <li>
                          <Link
                            to="/freehand-canvas"
                            className="block rounded-xl px-3 py-2 text-sm font-medium transition hover:bg-slate-100"
                            onClick={() => setIsMenuOpen(false)}
                          >
                            Drawing Canvas
                          </Link>
                        </li>
                        <li>
                          <Link
                            to="/library/reference-materials"
                            className="block rounded-xl px-3 py-2 text-sm font-medium transition hover:bg-slate-100"
                            onClick={() => setIsMenuOpen(false)}
                          >
                            Reference Materials
                          </Link>
                        </li>
                        <li>
                          <Link
                            to="/library/how-to"
                            className="block rounded-xl px-3 py-2 text-sm font-medium transition hover:bg-slate-100"
                            onClick={() => setIsMenuOpen(false)}
                          >
                            How To ...
                          </Link>
                        </li>
                      </ul>
                    </li>
                  </ul>
                </nav>
              </div>
            )}

            <div className="flex items-center gap-3">
              <LandingPageAuthActions onOpenAuthDialog={handleOpenAuthDialog} />
            </div>
          </div>
        </div>
      </header>

      <AuthDialog
        isOpen={isAuthDialogOpen}
        initialMode={authMode}
        onClose={() => setIsAuthDialogOpen(false)}
      />

      {/* Hero Section */}
      <section
        className="relative flex min-h-[85vh] flex-col justify-between rounded-2xl text-center text-white mx-4 mb-4 bg-cover bg-center px-4 py-6 sm:px-6 sm:py-8 md:min-h-screen md:px-8"
        style={{ backgroundImage: `url(${backgroundQuilt})` }}
      >
        <div className="absolute inset-0 bg-slate-950/10"></div>

        <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-start">
          <h1 className="self-center mt-1 sm:mt-4 pt-8 text-2xl sm:text-4xl font-bold tracking-tight text-title-blue text-shadow-sm">
            Design Your Dream Quilt
          </h1>
          <h3 className="self-center mt-2 mb-6 max-w-3xl text-center text-xl sm:text-3xl tracking-tight text-title-blue text-shadow-sm">
            Create, save and organize your quilting projects
          </h3>
        </div>

        {user && !hasVisitedEditor && (
          <div className="mx-auto mt-6 flex w-full max-w-3xl flex-col items-start px-4 text-left sm:px-0">
            <div className="text-3xl italic tracking-tight text-title-blue font-semibold sm:text-4xl">
              Welcome!
            </div>
            <button
              type="button"
              className="mt-6 rounded-2xl z-20 px-5 py-3 text-base font-bold bg-get-started text-white transition hover:bg-hover-blue md:text-lg"
              onClick={async () => {
                await markEditorVisited();
                navigate("/block-editor");
              }}
              aria-label="Get started by creating a block design"
            >
              Get started by creating a block design
            </button>
          </div>
        )}

        <div className="self-start sm:mt-8 md:mt-10 w-full max-w-xl px-4 sm:px-10 sm:ml-10 md:px-10 text-left sm:text-lg italic font-semibold text-title-blue">
          <p>
            “QuiltBox makes it easy to create customized quilt blocks and quilt
            designs. I can keep track of all of my quilting projects and reference materials.
          </p>
          <div className="mt-4 text-sm font-semibold text-title-blue">
            — Grace, Cozy Quilting
          </div>
        </div>

        <div className="relative z-10 mt-4 sm:mt-8 mb-8 w-full max-w-6xl px-4 sm:px-0 mx-auto">
          <div className="grid justify-center gap-3 sm:gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {features.map((feature, index) => (
              <div
                key={index}
                className="max-w-100 sm:max-w-104 rounded-2xl border border-white/30 bg-white/40 p-4 shadow-lg backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div>{feature.icon}</div>
                <h3 className="sm:mt-3 text-base text-title-blue font-bold sm:text-lg">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-title-blue font-medium">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-white">
        <div className="mx-auto flex max-w-300 flex-col gap-2 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-sm">
            © {new Date().getFullYear()} QuiltBox. All rights reserved.
          </p>
          <p className="text-sm text-slate-400">{currentDate}</p>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
