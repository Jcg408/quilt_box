import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import LandingPage from "./components/landing/LandingPage";
import BlockDesignsPage from "./components/landing/BlockDesignsPage";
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
          <Route path="/block-designs" element={<BlockDesignsPage />} />
          <Route path="/quilt-designs" element={<QuiltDesignsPage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/library/:section" element={<LibraryPage />} />
          <Route path="/block-editor" element={<QuiltEditor />} />
          <Route path="/block-editor/:designId" element={<QuiltEditor />} />
          <Route path="/quilt-editor" element={<QuiltBoardEditor />} />
          <Route path="/quilt-editor/:quiltId" element={<QuiltBoardEditor />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
