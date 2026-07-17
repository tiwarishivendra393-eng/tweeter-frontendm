import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import * as authApi from "../api/auth.api";
import { validatePassword, validateConfirmPassword } from "../utils/validateAuth";

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const { applyAuthSession } = useAuth();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const validateForm = () => {
    const errors = {};
    const passwordError = validatePassword(password, { isRegister: true });
    const confirmError = validateConfirmPassword(password, confirmPassword);
    if (passwordError) errors.password = passwordError;
    if (confirmError) errors.confirmPassword = confirmError;
    if (!token) errors.token = "Reset link is missing or invalid";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const res = await authApi.resetPassword({ token, password });
      applyAuthSession(res.data.token, res.data.user);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message || "Could not reset password");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (field) =>
    `input-field ${fieldErrors[field] ? "border-danger ring-1 ring-danger/30" : ""}`;

  return (
    <div className="min-h-screen bg-linkedin-bg flex items-center justify-center px-4 py-8">
      <div className="bg-cream-card rounded-2xl border border-linkedin-border p-8 w-full max-w-[420px] shadow-xl shadow-black/30">
        <h2 className="text-2xl font-semibold text-center mb-2 text-linkedin-text">
          Reset password
        </h2>
        <p className="text-sm text-linkedin-muted text-center mb-6">
          Choose a new password for your account.
        </p>

        {(error || fieldErrors.token) && (
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2 mb-4">
            {error || fieldErrors.token}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="password" className="block text-sm font-medium mb-1.5 text-linkedin-text">
              New password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }}
              placeholder="Min. 6 chars, letter + number"
              autoComplete="new-password"
              className={inputClass("password")}
            />
            {fieldErrors.password && (
              <p className="text-xs text-red-400 mt-1">{fieldErrors.password}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium mb-1.5 text-linkedin-text"
            >
              Confirm password
            </label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
              }}
              placeholder="Re-enter password"
              autoComplete="new-password"
              className={inputClass("confirmPassword")}
            />
            {fieldErrors.confirmPassword && (
              <p className="text-xs text-red-400 mt-1">{fieldErrors.confirmPassword}</p>
            )}
          </div>

          <button type="submit" disabled={submitting || !token} className="btn-primary w-full py-2.5 rounded-lg">
            {submitting ? "Saving..." : "Reset password"}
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
