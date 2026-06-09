import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import LandingPage from "../components/landing/LandingPage";

// Helper to render with router
const renderWithRouter = (component) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe("LandingPage - Smoke Test", () => {
  it("renders without crashing", () => {
    renderWithRouter(<LandingPage />);
    expect(screen.getByText("Design Your Dream Quilt")).toBeInTheDocument();
  });
});
