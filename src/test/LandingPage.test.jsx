import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import LandingPage from "../components/landing/LandingPage";
import { AuthProvider } from "../contexts/AuthContext.jsx";

// Helper to render with router and auth provider
const renderWithProviders = (component) => {
  return render(
    <BrowserRouter>
      <AuthProvider>{component}</AuthProvider>
    </BrowserRouter>,
  );
};

describe("LandingPage - Smoke Test", () => {
  it("renders without crashing and shows the signup prompt", () => {
    renderWithProviders(<LandingPage />);
    expect(screen.getByText("Design Your Dream Quilt")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Create and save quilt designs after logging in or signing up.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /QuiltBox makes it easy to customize quilt designs and keep track of my fabric stash and project notes/i,
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText("Start Project")).not.toBeInTheDocument();
  });
});
