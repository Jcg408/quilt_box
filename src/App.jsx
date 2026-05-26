import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";
import LandingPage from "./components/LandingPage";
import LibraryPage from "./components/LibraryPage";
import QuiltEditor from "./components/QuiltEditor";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/library" element={<LibraryPage />} />
        <Route path="/editor" element={<QuiltEditor />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
