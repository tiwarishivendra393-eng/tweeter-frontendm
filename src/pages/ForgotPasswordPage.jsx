import { useState } from "react";
import { Link } from "react-router-dom";
import * as authApi from "../api/auth.api";
import { validateEmail } from "../utils/validateAuth";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [resetUrl, setResetUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setResetUrl("");

    const emailError = validateEmail(email);
    if (emailError) {
      setFieldError(emailError);
      return;
    }
    setFieldError("");
    setSubmitting(true);

    try {
      const res = await authApi.forgotPassword({
        email: email.trim().toLowerCase(),
      });
      setMessage(res.message || "If that email is registered, you will receive a password reset link.");
      if (res.data?.resetUrl) {
        setResetUrl(res.data.resetUrl);
      }
    } catch (err) {
      setError(err.message || "Could not send reset link");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-linkedin-bg flex items-center justify-center px-4 py-8">
      <div className="bg-cream-card rounded-2xl border border-linkedin-border p-8 w-full max-w-[420px] shadow-xl shadow-black/30">
        <h2 className="text-2xl font-semibold text-center mb-2 text-linkedin-text">
          Forgot password
        </h2>
        <p className="text-sm text-linkedin-muted text-center mb-6">
          Enter your email and we&apos;ll send you a link to reset your password.
        </p>

        {error && (
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2 mb-4">
            {error}
          </p>
        )}

        {message && (
          <div className="text-sm text-linkedin-text bg-cream-highlight border border-linkedin-border rounded-lg px-3 py-2 mb-4 space-y-2">
            <p>{message}</p>
            {resetUrl && (
              <p className="text-xs text-linkedin-muted">
                Dev only — open this link:{" "}
                <Link
                  to={`${new URL(resetUrl).pathname}${new URL(resetUrl).search}`}
                  className="text-linkedin-blue underline break-all"
                >
                  Reset password
                </Link>
              </p>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="email" className="block text-sm font-medium mb-1.5 text-linkedin-text">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setFieldError("");
              }}
              placeholder="you@example.com"
              autoComplete="email"
              className={`input-field ${fieldError ? "border-danger ring-1 ring-danger/30" : ""}`}
            />
            {fieldError && <p className="text-xs text-red-400 mt-1">{fieldError}</p>}
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5 rounded-lg">
            {submitting ? "Sending..." : "Send reset link"}
          </button>
        </form>

        <p className="text-sm text-center mt-6 text-linkedin-muted">
          <Link to="/login" className="text-linkedin-blue hover:underline font-medium">
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
