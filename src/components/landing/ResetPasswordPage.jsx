import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { requestPasswordReset } from "../../api/authApi.js";

function ResetPasswordPage() {
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || "");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setIsSubmitting(true);

    try {
      const response = await requestPasswordReset(
        email.trim(),
        password,
        passwordConfirmation,
      );
      setSuccessMessage(
        response.message ||
          "Password updated successfully. You can now log in.",
      );
      setPassword("");
      setPasswordConfirmation("");
    } catch (error) {
      setErrorMessage(
        error.message || "Unable to update your password. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(82,182,254,0.28),transparent_35%),linear-gradient(180deg,#f8fbfe_0%,#edf6fb_52%,#fdfefe_100%)] px-6 py-10 text-slate-900 sm:px-10 lg:px-16">
      <div className="mx-auto max-w-xl">
        <section className="rounded-4xl border border-sky-100 bg-white/95 p-8 text-slate-900 shadow-[0_24px_80px_rgba(12,77,112,0.14)] sm:p-10">
          <div className="space-y-6">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-theme-blue">
                Reset Password
              </p>
              <p className="mt-4 text-sm leading-6 text-slate-600">
                Enter your account email and your new password.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <label className="grid gap-2 text-sm font-semibold text-slate-700">
                Email address
                <input
                  className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@example.com"
                  required
                />
              </label>

              <label className="grid gap-2 text-sm font-semibold text-slate-700">
                New password
                <input
                  className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  minLength={8}
                />
              </label>

              <label className="grid gap-2 text-sm font-semibold text-slate-700">
                Confirm new password
                <input
                  className="rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-theme-blue focus:ring-2 focus:ring-theme-blue/20"
                  type="password"
                  value={passwordConfirmation}
                  onChange={(event) =>
                    setPasswordConfirmation(event.target.value)
                  }
                  required
                  minLength={8}
                />
              </label>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-2xl bg-theme-blue px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#09537b]"
              >
                {isSubmitting ? "Updating..." : "Update password"}
              </button>
            </form>

            {successMessage && (
              <div className="grid gap-3 rounded-2xl border border-sky-100 bg-sky-50/70 px-4 py-3 text-sm text-slate-700">
                <p>{successMessage}</p>
              </div>
            )}

            {errorMessage && (
              <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {errorMessage}
              </p>
            )}

            <Link
              className="inline-flex rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              to="/"
            >
              Back to home
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

export default ResetPasswordPage;
