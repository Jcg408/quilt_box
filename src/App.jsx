import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import LandingPage from "./components/landing/LandingPage";
import DesignsPage from "./components/landing/DesignsPage";
import QuiltEditor from "./components/editor/QuiltEditor";
import ResetPasswordPage from "./components/landing/ResetPasswordPage";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/designs" element={<DesignsPage />} />
          <Route path="/editor" element={<QuiltEditor />} />
          <Route path="/editor/:designId" element={<QuiltEditor />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
