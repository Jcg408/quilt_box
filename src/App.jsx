import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SpeedInsights } from "@vercel/speed-insights/react";
import "./App.css";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import LandingPage from "./components/landing/LandingPage";
import BlockDesignsPage from "./components/landing/BlockDesignsPage";
import QuiltDesignsPage from "./components/landing/QuiltDesignsPage";
import FabricCalculator from "./components/landing/library/FabricCalculator.jsx";
import FabricSwatches from "./components/landing/library/FabricSwatches.jsx";
import ReferenceMaterials from "./components/landing/library/ReferenceMaterials.jsx";
import HowTo from "./components/landing/library/DesignGuides.jsx";
import CustomizeShapesGuide from "./components/landing/library/CustomizeShapesGuide.jsx";
import DraggingFabricGuide from "./components/landing/library/DraggingFabricGuide.jsx";
import KeyboardShortcuts from "./components/landing/library/KeyboardShortcuts.jsx";
import ResetPasswordPage from "./components/landing/ResetPasswordPage";
import BlockEditor from "./components/block-editor/BlockEditor";
import QuiltEditor from "./components/quilt-editor/QuiltEditor";
import { PrivacyPolicy, ServiceTerms } from "./components/policy/PolicyViewer";

function App() {
  return (
    <BrowserRouter>
      <SpeedInsights />
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/block-designs" element={<BlockDesignsPage />} />
          <Route path="/quilt-designs" element={<QuiltDesignsPage />} />
          <Route path="/library/fabric-calculator" element={<FabricCalculator />} />
          <Route path="/library/fabric-swatches" element={<FabricSwatches />} />
          <Route path="/library/reference-materials" element={<ReferenceMaterials />} />
          <Route path="/library/how-to" element={<HowTo />} />
          <Route path="/library/how-to/customize-shapes" element={<CustomizeShapesGuide />} />
          <Route path="/library/how-to/dragging-fabric-image" element={<DraggingFabricGuide />} />
          <Route path="/library/keyboard-shortcuts" element={<KeyboardShortcuts />} />
          <Route path="/block-editor" element={<BlockEditor />} />
          <Route path="/block-editor/:designId" element={<BlockEditor />} />
          <Route path="/quilt-editor" element={<QuiltEditor />} />
          <Route path="/quilt-editor/:designId" element={<QuiltEditor />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<ServiceTerms />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
