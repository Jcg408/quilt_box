import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";
import LandingPage from "./components/LandingPage";
import DesignsPage from "./components/DesignsPage";
import QuiltEditor from "./components/QuiltEditor";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/designs" element={<DesignsPage />} />
        <Route path="/editor" element={<QuiltEditor />} />
        <Route path="/editor/:designId" element={<QuiltEditor />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
