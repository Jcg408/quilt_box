import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SpeedInsights } from "@vercel/speed-insights/react";
import "./App.css";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import LandingPage from "./components/landing/LandingPage";
import BlockDesignsPage from "./components/landing/BlockDesignsPage";
import LibraryPage from "./components/landing/LibraryPage";
import ResetPasswordPage from "./components/landing/ResetPasswordPage";
import BlockEditor from "./components/block-editor/BlockEditor";
import QuiltEditor from "./components/quilt-editor/QuiltEditor";

function App() {
  return (
    <BrowserRouter>
      <SpeedInsights />
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/block-designs" element={<BlockDesignsPage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/library/:section" element={<LibraryPage />} />
          <Route path="/block-editor" element={<BlockEditor />} />
          <Route path="/block-editor/:designId" element={<BlockEditor />} />
          <Route path="/quilt-editor" element={<QuiltEditor />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
