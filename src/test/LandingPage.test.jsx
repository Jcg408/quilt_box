import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, renderHook, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router-dom";
import LandingPage from "../components/landing/LandingPage";
import AuthDialog from "../components/landing/AuthDialog.jsx";
import { AuthProvider, useAuth } from "../contexts/AuthContext.jsx";
import { login as loginRequest } from "../api/authApi.js";

vi.mock("../api/authApi.js", () => ({
  fetchCurrentUser: vi.fn().mockResolvedValue(null),
  login: vi.fn(),
  logout: vi.fn(),
  signup: vi.fn(),
  updateCurrentUser: vi.fn(),
  requestPasswordReset: vi.fn(),
}));

// Helper to render with router and auth provider
const renderWithProviders = (component) => {
  return render(
    <BrowserRouter>
      <AuthProvider>{component}</AuthProvider>
    </BrowserRouter>,
  );
};

describe("LandingPage - Smoke Test", () => {
  it("renders without crashing", () => {
    renderWithProviders(<LandingPage />);
    expect(screen.getByText("Design Your Dream Quilt")).toBeInTheDocument();
    expect(screen.queryByText("Start Project")).not.toBeInTheDocument();
  });
});

describe("AuthContext - session refresh", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("deduplicates concurrent refresh requests", async () => {
    const fetchCurrentUser = (await import("../api/authApi.js")).fetchCurrentUser;
    vi.mocked(fetchCurrentUser).mockResolvedValue({ id: 1, email: "saved@example.com" });

    const { result } = renderHook(() => useAuth(), {
      wrapper: ({ children }) => (
        <BrowserRouter>
          <AuthProvider>{children}</AuthProvider>
        </BrowserRouter>
      ),
    });

    await act(async () => {
      await Promise.all([result.current.refreshCurrentUser(), result.current.refreshCurrentUser()]);
    });

    expect(fetchCurrentUser).toHaveBeenCalledTimes(1);
  });
});

describe("AuthDialog - login form", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it("renders a remember-me toggle with a 15-day note", () => {
    render(
      <BrowserRouter>
        <AuthProvider>
          <AuthDialog isOpen={true} initialMode="login" onClose={() => {}} />
        </AuthProvider>
      </BrowserRouter>,
    );

    expect(screen.getByRole("switch", { name: /remember me/i })).toBeInTheDocument();
    expect(screen.getByText(/keeps you signed in for up to 15 days/i)).toBeInTheDocument();
  });

  it("submits the email and password and includes the remember-me flag when checked", async () => {
    const user = userEvent.setup();
    vi.mocked(loginRequest).mockResolvedValue({ id: 1, email: "saved@example.com" });

    render(
      <BrowserRouter>
        <AuthProvider>
          <AuthDialog isOpen={true} initialMode="login" onClose={() => {}} />
        </AuthProvider>
      </BrowserRouter>,
    );

    const emailInput = screen.getByRole("textbox", { name: /email/i });
    const passwordInput = document.querySelector('input[type="password"]');
    const rememberMeSwitch = screen.getByRole("switch", { name: /remember me/i });

    await user.clear(emailInput);
    await user.type(emailInput, "saved@example.com");
    await user.type(passwordInput, "SecurePass123");
    await user.click(rememberMeSwitch);
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    expect(loginRequest).toHaveBeenCalledWith("saved@example.com", "SecurePass123", true);
  });
});
