import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import AuthDialog from "./AuthDialog.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import LandingPageAuthActions from "./LandingPageAuthActions.jsx";
import geometricIcon from "../../svgs/geometric.svg";
import saveFileIcon from "../../svgs/saveFile.svg";
import dragDropIcon from "../../svgs/dragDrop.svg";

function LandingPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [isAuthDialogOpen, setIsAuthDialogOpen] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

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
          className="feature-icon"
        />
      ),
    },
    {
      title: "Save & Manage Projects",
      description:
        "Save your quilt ideas, edit them anytime, and organize your creative library. Import templates and images of fabric stashes.",
      icon: (
        <img src={saveFileIcon} alt="Save Project" className="feature-icon" />
      ),
    },
    {
      title: "Intuitive Drag & Drop",
      description:
        "Easily arrange your quilt blocks with drag-and-drop functionality. Position shapes, lines, and elements exactly where you want them with precision and ease.",
      icon: (
        <img src={dragDropIcon} alt="Drag and Drop" className="feature-icon" />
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
                      <Link to="/designs">Block Designs</Link>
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
                        <option value="/library/fabric-swatches">
                          Fabric Swatches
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
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">Design Your Dream Quilt</h1>
          <h3 className="hero-subtitle">
            Create, save and organize your quilting projects
          </h3>
        </div>
      </section>

      <section className="mx-auto max-w-lg rounded-md bg-white shadow-md py-6 px-6">
        <div className="text-center italic font-semibold">
          <p className="text-xl">
            “QuiltBox makes it easy to customize quilt designs and keep track of
            my fabric stash and project notes.
            <br /> The editor is intuitive, and I am able to save and store all
            of my block designs.”
          </p>
          <div className="mt-4">— Grace, Cozy Quilting</div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="features-container">
          <h2 className="features-heading"></h2>
          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon">{feature.icon}</div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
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
