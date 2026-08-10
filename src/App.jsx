import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import LandingPage from "./components/landing/LandingPage";
import DesignsPage from "./components/landing/DesignsPage";
import LibraryPage from "./components/landing/LibraryPage";
import QuiltDesignsPage from "./components/landing/QuiltDesignsPage";
import QuiltEditor from "./components/editor/QuiltEditor";
import QuiltBoardEditor from "./components/editor/QuiltBoardEditor";
import ResetPasswordPage from "./components/landing/ResetPasswordPage";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/designs" element={<DesignsPage />} />
          <Route path="/quilt-designs" element={<QuiltDesignsPage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/library/:section" element={<LibraryPage />} />
          <Route path="/editor" element={<QuiltEditor />} />
          <Route path="/editor/:designId" element={<QuiltEditor />} />
          <Route path="/quilt-board" element={<QuiltBoardEditor />} />
          <Route path="/quilt-board/:quiltId" element={<QuiltBoardEditor />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
