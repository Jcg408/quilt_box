import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.jsx";
import eyeOpenIcon from "../../svgs/eyeOpen.svg";
import eyeSlashIcon from "../../svgs/eyeSlash.svg";
import Tooltip from "../ui/Tooltip.jsx";

function getInitialFormState(email = "") {
  return {
    email,
    password: "",
    firstName: "",
    lastName: "",
    passwordConfirmation: "",
  };
}

function AuthDialog({ isOpen, initialMode = "login", onClose }) {
  const [authMode, setAuthMode] = useState(initialMode);
  const [formState, setFormState] = useState(() => getInitialFormState());
  const [loginError, setLoginError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);
  const [showConfirmMatch, setShowConfirmMatch] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { login, signup } = useAuth();

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setAuthMode(initialMode);
    setLoginError(null);
    setRememberMe(false);
    setFormState(getInitialFormState());
  }, [initialMode, isOpen]);

  const updateField = (fieldName) => (event) => {
    const { value } = event.target;
    setFormState((currentState) => ({
      ...currentState,
      [fieldName]: value,
    }));
    // Clear error when user starts typing in password or email fields
    if ((fieldName === "password" || fieldName === "email") && loginError) {
      setLoginError(null);
    }
  };

  const passwordsMatch =
    formState.passwordConfirmation.length > 0 &&
    formState.password === formState.passwordConfirmation;

  useEffect(() => {
    if (formState.passwordConfirmation.length === 0) {
      setShowConfirmMatch(false);
      return;
    }

    setShowConfirmMatch(false);
    const timeout = setTimeout(() => {
      setShowConfirmMatch(true);
    }, 400);

    return () => clearTimeout(timeout);
  }, [formState.passwordConfirmation, formState.password]);

  if (!isOpen) {
    return null;
  }

  const handleClose = () => {
    setLoginError(null);
    onClose();
  };

  const handleAuthSubmit = async (event) => {
    event.preventDefault();
    setLoginError(null);
    setIsSubmitting(true);

    try {
      if (authMode === "signup") {
        await signup({
          first_name: formState.firstName.trim(),
          last_name: formState.lastName.trim(),
          email: formState.email.trim(),
          password: formState.password,
          password_confirmation: formState.passwordConfirmation,
        });
        handleClose();
      } else {
        const trimmedEmail = formState.email.trim();
        await login(trimmedEmail, formState.password, rememberMe);
        handleClose();
      }
    } catch (error) {
      setLoginError(error.message || "Failed to authenticate.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAuthKeyDown = async (event) => {
    if (event.key !== "Enter") return;

    event.preventDefault();
    await handleAuthSubmit(event);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-6">
      <div className="relative w-full max-w-xl rounded-[28px] bg-white p-8 shadow-2xl ring-1 ring-slate-900/5">
        <button
          className="absolute right-4 top-4 text-2xl text-slate-500 transition hover:text-slate-900"
          onClick={handleClose}
          aria-label="Close login dialog"
        >
          ×
        </button>
        <h2 className="mb-6 text-3xl font-semibold text-slate-900">
          {authMode === "signup" ? "Create your account" : "Login to QuiltBox"}
        </h2>
        <form onSubmit={handleAuthSubmit} className="grid gap-4">
          {authMode === "signup" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2 text-sm font-semibold text-slate-700">
                First Name
                <input
                  className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
                  type="text"
                  value={formState.firstName}
                  onChange={updateField("firstName")}
                  required
                />
              </label>
              <label className="grid gap-2 text-sm font-semibold text-slate-700">
                Last Name
                <input
                  className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
                  type="text"
                  value={formState.lastName}
                  onChange={updateField("lastName")}
                  required
                />
              </label>
            </div>
          )}
          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Email
            <input
              className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
              type="email"
              value={formState.email}
              onChange={updateField("email")}
              onKeyDown={handleAuthKeyDown}
              required
            />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Password
            <div className="relative">
              <input
                className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 pr-12 text-sm text-slate-900 outline-none transition focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
                type={showPassword ? "text" : "password"}
                value={formState.password}
                onChange={updateField("password")}
                onKeyDown={handleAuthKeyDown}
                required
              />
              <div className="absolute inset-y-0 right-3 flex items-center">
                <Tooltip label="Show/Hide">
                  <button
                    type="button"
                    className="flex items-center text-slate-500 transition hover:text-slate-900"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    <img
                      src={showPassword ? eyeSlashIcon : eyeOpenIcon}
                      alt=""
                      className="h-5 w-5"
                    />
                  </button>
                </Tooltip>
              </div>
            </div>
            {authMode === "signup" && (
              <p className="text-xs text-theme-red pt-1">
                Minimum 10 alphanumeric characters, at least 1 capitalized letter
              </p>
            )}
          </label>
          {authMode === "login" && (
            <label className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
              <div className="min-w-0">
                <span className="block font-semibold text-slate-800">Remember me</span>
                <span className="block text-xs text-slate-500">Keeps you signed in for up to 15 days.</span>
              </div>
              <span className="relative inline-flex h-6 w-11 items-center">
                <input
                  type="checkbox"
                  role="switch"
                  checked={rememberMe}
                  onChange={(event) => setRememberMe(event.target.checked)}
                  className="peer sr-only"
                  aria-label="Remember me"
                />
                <span className="absolute inset-0 rounded-full bg-slate-300 transition peer-checked:bg-theme-blue" />
                <span className="absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
              </span>
            </label>
          )}
          {authMode === "login" && (
            <div className="flex justify-end">
              <button
                type="button"
                className="text-sm text-theme-blue transition hover:text-[#09537b]"
                onClick={() => {
                  handleClose();
                  navigate("/reset-password", {
                    state: { email: formState.email.trim() },
                  });
                }}
              >
                Forgot password?
              </button>
            </div>
          )}
          {authMode === "signup" && (
            <label className="grid gap-2 text-sm font-semibold text-slate-700">
              Confirm Password
              <div className="relative">
                <input
                  className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 pr-12 text-sm text-slate-900 outline-none transition focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
                  type={showPasswordConfirmation ? "text" : "password"}
                  value={formState.passwordConfirmation}
                  onChange={updateField("passwordConfirmation")}
                  onKeyDown={handleAuthKeyDown}
                  required
                />
                <div className="absolute inset-y-0 right-3 flex items-center">
                  <Tooltip label="Show/Hide">
                    <button
                      type="button"
                      className="right-3 items-center text-slate-500 transition hover:text-slate-900"
                      onClick={() => setShowPasswordConfirmation((current) => !current)}
                      aria-label={
                        showPasswordConfirmation
                          ? "Hide password confirmation"
                          : "Show password confirmation"
                      }
                    >
                      <img
                        src={showPasswordConfirmation ? eyeSlashIcon : eyeOpenIcon}
                        alt=""
                        className="h-5 w-5"
                      />
                    </button>
                  </Tooltip>
                </div>
              </div>
              {showConfirmMatch && (
                <p className={`text-sm ${passwordsMatch ? "text-emerald-600" : "text-red-600"}`}>
                  {passwordsMatch ? "Match" : "Not a match"}
                </p>
              )}
            </label>
          )}
          {loginError && <p className="text-sm text-red-600">{loginError}</p>}
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
            <span>
              {authMode === "signup" ? "Already have an account?" : "Don’t have an account?"}
            </span>
            <button
              type="button"
              className="font-semibold text-theme-blue transition hover:text-theme-blue"
              onClick={() => {
                setAuthMode(authMode === "signup" ? "login" : "signup");
                setLoginError(null);
              }}
            >
              {authMode === "signup" ? "Log in" : "Sign up"}
            </button>
          </div>
          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-2xl bg-theme-blue px-5 py-3 text-sm font-semibold text-white transition hover:bg-hover-blue disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? (
                <span className="inline-flex items-center gap-2">
                  <span
                    className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"
                    aria-hidden="true"
                  />
                  Signing in...
                </span>
              ) : authMode === "signup" ? (
                "Create Account"
              ) : (
                "Sign In"
              )}
            </button>
            <button
              type="button"
              className="rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              onClick={handleClose}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AuthDialog;
