import { useState } from "react";
import { useNavigate } from "react-router-dom";
import geometricIcon from "../svgs/geometric.svg";
import saveFileIcon from "../svgs/saveFile.svg";
import dragDropIcon from "../svgs/dragDrop.svg";

function LandingPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const navigate = useNavigate();

  const currentDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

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
      {/* Header */}
      <header className="header">
        <div className="header-container">
          <div className="logo">
            <span className="logo-icon">🧵</span>
            <span className="logo-text">QuiltBox</span>
          </div>

          <div className="header-right">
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
                  <a href="#library">Library</a>
                </li>
                <li>
                  <a href="#resources">Resources</a>
                </li>
                <li>
                  <a href="#fabrics">Fabrics</a>
                </li>
                <li>
                  <a href="#templates">Templates</a>
                </li>
              </ul>
            </nav>

            <div className="header-actions">
              {isLoggedIn ? (
                <>
                  <button
                    className="logout-btn"
                    onClick={() => setIsLoggedIn(false)}
                  >
                    Log Out
                  </button>
                  <div className="user-avatar">JG</div>
                </>
              ) : (
                <button
                  className="login-btn"
                  onClick={() => setIsLoggedIn(true)}
                >
                  Login
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">Design Your Dream Quilt</h1>
          <h3 className="hero-subtitle">
            Create, save and organize your quilting projects
          </h3>
          <button className="cta-button" onClick={() => navigate("/editor")}>
            Start Project
          </button>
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
