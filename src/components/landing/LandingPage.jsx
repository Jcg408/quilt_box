import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import AuthDialog from "./AuthDialog.jsx";
import { updateCurrentUser } from "../../api/authApi.js";
import { useAuth } from "../../contexts/AuthContext.jsx";
import LandingPageAuthActions from "./LandingPageAuthActions.jsx";
import geometricIcon from "../../svgs/geometric.svg";
import saveFileIcon from "../../svgs/saveFile.svg";
import dragDropIcon from "../../svgs/dragDrop.svg";
import backgroundQuilt from "../../assets/background_quilt.png";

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
          className="h-14 w-14 mb-3"
        />
      ),
    },
    {
      title: "Save & Manage Projects",
      description:
        "Save your quilt ideas, edit them anytime, and organize your creative library. Import templates and images of fabric stashes.",
      icon: (
        <img src={saveFileIcon} alt="Save Project" className="h-14 w-14 mb-3" />
      ),
    },
    {
      title: "Intuitive Drag & Drop",
      description:
        "Easily arrange your quilt blocks with drag-and-drop functionality. Position shapes, lines, and elements exactly where you want them with precision and ease.",
      icon: (
        <img
          src={dragDropIcon}
          alt="Drag and Drop"
          className="h-14 w-14 mb-3"
        />
      ),
    },
  ];

  return (
    <div className="app">
      <header className="header">
        <div className="header-container">
          <div className="logo">
            <span className="logo-icon">🧵</span>
            <span className="logo-text">QuiltBox</span>
          </div>

          <div className="header-right">
            {user && (
              <div>
                <button
                  className="menu-toggle"
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                  aria-label="Toggle menu"
                >
                  ☰
                </button>

                <nav className={`nav ${isMenuOpen ? "nav-open" : ""}`}>
                  <ul className="nav-list">
                    <li>
                      <Link to="/editor">Block Design Editor</Link>
                    </li>
                    <li>
                      <Link to="/designs">Block Design Gallery</Link>
                    </li>
                    <li>
                      <label className="sr-only" htmlFor="library-select">
                        Library section
                      </label>
                      <select
                        id="library-select"
                        className="nav-dropdown"
                        defaultValue=""
                        onChange={(event) => {
                          const selectedPath = event.target.value;
                          if (selectedPath) {
                            navigate(selectedPath);
                          }
                        }}
                      >
                        <option value="" hidden>
                          Library
                        </option>
                        <option value="/library/quilt-patterns">
                          Quilt Patterns & Designs
                        </option>
                        <option value="/library/fabric-calculator">
                          Fabric Calculator
                        </option>
                        <option value="/library/fabric-swatches">
                          Fabric Samples
                        </option>
                        <option value="/library/reference-materials">
                          Reference Materials
                        </option>
                        <option value="/library/how-to">How To ...</option>
                      </select>
                    </li>
                  </ul>
                </nav>
              </div>
            )}

            <div className="header-actions flex items-center gap-4">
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
        className="relative flex h-screen min-h-10 flex-col justify-between overflow-hidden rounded-2xl text-center text-white mx-4 mb-4 bg-cover bg-center px-6 py-4"
        style={{ backgroundImage: `url(${backgroundQuilt})` }}
      >
        <div className="absolute inset-0 bg-slate-950/10"></div>

        <div className="relative z-10 mx-auto flex w-full max-w-300 flex-col items-start">
          <h1 className="self-center mt-4 pt-8 text-5xl font-bold tracking-tight text-title-blue text-shadow-sm md:text-6xl">
            Design Your Dream Quilt
          </h1>
          <h3 className="self-center mt-2 mb-6 max-w-3xl text-center text-2xl tracking-tight text-title-blue text-shadow-sm md:text-3xl">
            Create, save and organize your quilting projects
          </h3>
        </div>

        {user && !hasVisitedEditor && (
          <div className="mx-20 mt-6 flex max-w-3xl flex-col items-start justify-start px-0 py-0 text-left">
            <div className="text-4xl italic tracking-tight text-title-blue font-semibold sm:text-5xl">
              Welcome!
            </div>
            <button
              type="button"
              className="mt-6 rounded-2xl z-20 px-5 py-3 text-xl font-bold bg-get-started text-white transition welcome-cta-button"
              onClick={async () => {
                await markEditorVisited();
                navigate("/editor");
              }}
              aria-label="Get started by creating a block design"
            >
              Get started by creating a block design
            </button>
          </div>
        )}

        <div className="mx-20 mt-15 max-w-xl text-left italic font-semibold text-wrap text-title-blue">
          <p>
            “QuiltBox makes it easy to customize quilt block designs and keep
            track
            <br /> of my fabric stash and project notes. The editor is
            intuitive, and I am able to save and store all of my block designs.”
          </p>
          <div className="mt-4 text-sm font-semibold text-title-blue">
            — Grace, Cozy Quilting
          </div>
        </div>

        <div className="relative z-10 mt-2 mb-8 w-full max-w-300 mx-auto">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {features.map((feature, index) => (
              <div
                key={index}
                className="rounded-2xl border border-white/30 bg-white/50 p-3 shadow-lg backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div>{feature.icon}</div>
                <h3 className="mt-3 text-lg  text-title-blue font-bold">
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
      <footer className="footer">
        <div className="footer-container">
          <p className="footer-text">
            © {new Date().getFullYear()} QuiltBox. All rights reserved.
          </p>
          <p className="footer-date">{currentDate}</p>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
