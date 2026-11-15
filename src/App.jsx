import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SpeedInsights } from "@vercel/speed-insights/react";
import "./App.css";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import { MessageProvider } from "./contexts/MessageContext.jsx";
import LandingPage from "./components/landing/LandingPage";
import BlockDesignList from "./components/landing/BlockDesignList.jsx";
import QuiltDesignList from "./components/landing/QuiltDesignList.jsx";
import FabricSwatches from "./components/landing/library/FabricSwatches.jsx";
import ReferenceMaterials from "./components/landing/library/ReferenceMaterials.jsx";
import DesignGuides from "./components/landing/library/DesignGuides.jsx";
import CustomizeShapesGuide from "./components/landing/library/CustomizeShapesGuide.jsx";
import DraggingFabricGuide from "./components/landing/library/DraggingFabricGuide.jsx";
import KeyboardShortcuts from "./components/landing/library/KeyboardShortcuts.jsx";
import QuiltDimensionGuide from "./components/landing/library/QuiltDimensionGuide.jsx";
import ResetPasswordPage from "./components/landing/ResetPasswordPage";
import DemoFeedbackForm from "./components/landing/DemoFeedbackForm.jsx";
import BlockEditor from "./components/block-editor/BlockEditor";
import QuiltEditor from "./components/quilt-editor/QuiltEditor";
import ProspectAdminPanel from "./pages/ProspectAdminPanel.jsx";
import { PrivacyPolicy, ServiceTerms } from "./components/policy/PolicyViewer";

function App() {
  return (
    <BrowserRouter>
      <SpeedInsights />
      <AuthProvider>
        <MessageProvider>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/demo-quiltbox" element={<DemoFeedbackForm />} />
            <Route path="/library/fabric-swatches" element={<FabricSwatches />} />
            <Route path="/references" element={<ReferenceMaterials />} />
            <Route path="/library/design-guides" element={<DesignGuides />} />
            <Route path="/library/design-guides/customize-shapes" element={<CustomizeShapesGuide />} />
            <Route path="/library/design-guides/dragging-fabric-image" element={<DraggingFabricGuide />} />
            <Route path="/library/keyboard-shortcuts" element={<KeyboardShortcuts />} />
            <Route path="/library/quilt-dimension" element={<QuiltDimensionGuide />} />
            <Route path="/block-editor" element={<BlockEditor />} />
            <Route path="/block-editor/:designId" element={<BlockEditor />} />
            <Route path="/block-designs" element={<BlockDesignList />} />
            <Route path="/quilt-designs" element={<QuiltDesignList />} />
            <Route path="/quilt-editor" element={<QuiltEditor />} />
            <Route path="/quilt-editor/:designId" element={<QuiltEditor />} />
            <Route path="/admin/prospects" element={<ProspectAdminPanel />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/terms" element={<ServiceTerms />} />
          </Routes>
        </MessageProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
