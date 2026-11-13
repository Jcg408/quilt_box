import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import AuthDialog from "./AuthDialog.jsx";
import { updateCurrentUser } from "../../api/authApi.js";
import { useAuth } from "../../contexts/AuthContext.jsx";
import LandingPageAuthActions from "./LandingPageAuthActions.jsx";
import LibrarySelect from "./LibrarySelect.jsx";
import geometricIcon from "../../svgs/geometric.svg";
import paintIcon from "../../svgs/paint.svg";
import calculatorIcon from "../../svgs/calculator.svg";
import backgroundQuilt from "../../assets/background_quilt.png";
import threadIcon from "../../assets/thread_icon.png";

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

  const markEditorVisited = () => {
    if (!user || hasVisitedEditor) {
      return;
    }

    updateCurrentUser({ metadata: { welcome_banner: true } });
    refreshCurrentUser();
  };

  useEffect(() => {
    return () => {
      if (user && !hasVisitedEditor) {
        void markEditorVisited();
      }
    };
  }, [user, hasVisitedEditor]);

  const handleOpenAuthDialog = (mode) => {
    setAuthMode(mode);
    setIsAuthDialogOpen(true);
  };

  const features = [
    {
      title: "Draft Custom Quilt Blocks",
      description:
        "Design original blocks from scratch using geometric shapes that can be customized. Transform, resize, add color and fabric, then save every block to your personal gallery.",
      icon: <img src={geometricIcon} alt="Design Quilts and Blocks" className="landing-icon" />,
    },
    {
      title: "Design Complete Quilt Tops",
      description:
        "Import your blocks onto the quilt board, add binding, and fill surrounding spaces, fabric strips, and borders using solid colors or swatches from your own stash.",
      icon: <img src={paintIcon} alt="Save Project" className="landing-icon" />,
    },
    {
      title: "Calculate and Organize",
      description:
        "Get instant yardage math, manage your blocks, quilts in organized galleries, and save important reference files in your personal repository",
      icon: <img src={calculatorIcon} alt="Drag and Drop" className="landing-icon" />,
    },
  ];

  return (
    <div className="app">
      <header className="sticky top-0 z-50 bg-white shadow-sm">
        <div className="mx-auto flex max-w-350 items-center justify-between gap-2 px-3 py-3 md:px-2 md:py-2">
          <div className="flex items-center gap-2 sm:gap-3 text-lg sm:text-2xl md:text-3xl font-bold text-theme-blue">
            <span>
              <img
                src={threadIcon}
                alt="spool of thread"
                className="object-contain w-9 h-9 sm:w-fit"
              />
            </span>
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
                        Block Design Canvas
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/quilt-editor"
                        className="font-medium cursor-default transition duration-200 ease-in-out hover:opacity-80"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        Quilt Design Canvas
                      </Link>
                    </li>
                    <li className="md:hidden">
                      <LibrarySelect navigate={navigate} setIsMenuOpen={setIsMenuOpen} />
                    </li>
                    <li className="hidden md:block relative group">
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 font-medium transition duration-200 ease-in-out hover:opacity-80"
                      >
                        Library
                        <span aria-hidden="true" className="text-lg leading-none">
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
                            to="/references"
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
                            to="/references"
                            className="block rounded-xl px-3 py-2 text-sm font-medium transition hover:bg-slate-100"
                            onClick={() => setIsMenuOpen(false)}
                          >
                            References
                          </Link>
                        </li>
                        <li>
                          <Link
                            to="/library/design-guides"
                            className="block rounded-xl px-3 py-2 text-sm font-medium transition hover:bg-slate-100"
                            onClick={() => setIsMenuOpen(false)}
                          >
                            Design Guides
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

      <section
        className="relative flex min-h-[85vh] flex-col justify-between rounded-2xl text-center text-white mx-4 mb-4 bg-cover px-4 pb-6 w-full sm:pb-8 md:min-h-screen md:px-8"
        style={{ backgroundImage: `url(${backgroundQuilt})` }}
      >
        <div className="pointer-events-none absolute inset-0 bg-slate-950/10" />

        <div className="relative mt-5 z-10 mx-auto flex w-full max-w-3xl flex-col items-start">
          <h1 className="self-center sm:mt-10 py-4 text-2xl sm:text-3xl md:text-4xl font-landing font-semibold text-title-blue text-shadow-sm">
            Custom Block & Quilt Design < br/> Made Simple
          </h1>
          <h3 className="self-center mt-3 mb-6 max-w-3xl text-center text-lg sm:text-xl md:text-2xl tracking-tight text-title-blue font-semibold">
            Build unique quilt blocks, plan full layouts effortlessly. <br/> Use sample colors and your personal fabric swatches in your design.
          </h3>
        </div>

        <div className="mx-25 mt-6 flex w-full max-w-3xl flex-col items-start px-4 text-left sm:px-0">
          <div className="mb-10 text-title-blue font-semibold">
            <h1 className="mb-2 text-2xl italic sm:text-4xl">Welcome!</h1>
            <p className="mb-2 text-sm sm:text-xl">
              This quilt design space is currently in demo mode. <br />
              It is a work in progress and a labor of love! <br />
              Feedback is welcome and encouraged. 
            </p>

            <button
              type="button"
              className="rounded-xl border bg-[#126187] px-4 py-2 text-md font-semibold text-white transition hover:bg-theme-blue hover:text-white"
              onClick={() => navigate("/demo-quiltbox")}
            >
              Share Demo Feedback
            </button>
          </div>

          {user && !hasVisitedEditor && (
            <button
              type="button"
              className="z-20 mt-6 rounded-2xl bg-get-started px-5 py-3 text-base font-bold text-white transition hover:bg-hover-blue md:text-lg"
              onClick={() => {
                markEditorVisited();
                navigate("/block-editor");
              }}
              aria-label="Get started by creating a block design"
            >
              Try out the block design canvas and create your first block.
            </button>
          )}
        </div>

        <div className="self-start sm:mt-4 md:mt-10 w-full max-w-xl px-4 sm:px-10 sm:ml-10 md:px-10 text-left text-sm sm:text-md md:text-lg italic font-semibold text-theme-blue">
          <p>
            “QuiltBox makes it easy to create customized quilt blocks and quilt designs. I can keep
            track of all of my quilting projects and reference materials.”
          </p>
          <div className="mt-4 text-sm font-semibold text-theme-blue">— Grace, Cozy Quilting</div>
        </div>

        <div className="relative z-10 mt-2 sm:mt-8 mb-6 w-full max-w-6xl px-4 sm:px-0 mx-auto">
          <div className="grid justify-center gap-2 sm:gap-4 sm:grid-cols-3">
            {features.map((feature, index) => (
              <div
                key={index}
                className="max-w-75 sm:max-w-90 rounded-xl border border-white/30 bg-white/70 p-2 sm:p-4 shadow-lg"
              >
                <div className="inline-flex items-center space-x-2">
                  {feature.icon}
                  <h3 className="sm:mt-3 text-md sm:text-lg text-title-blue font-bold ">
                    {feature.title}
                  </h3>
                </div>
                <p className="mt-2 text-xs sm:text-sm leading-6 text-theme-blue font-medium">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-slate-950 text-white">
        <div className="mx-auto flex max-w-300 flex-col gap-2 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-xs sm:text-sm">
            © {new Date().getFullYear()} QuiltBox. All rights reserved.
          </p>
          <div className="flex flex-end gap-3 text-xs sm:text-sm">
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms of Service</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
