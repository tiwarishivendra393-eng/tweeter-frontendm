import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import * as authApi from "../api/auth.api";
import {
  validateEmail,
  validatePassword,
  validateConfirmPassword,
} from "../utils/validateAuth";

const STEPS = { EMAIL: 1, CODE: 2, ACTION: 3 };

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { applyAuthSession } = useAuth();

  const [step, setStep] = useState(STEPS.EMAIL);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [devCode, setDevCode] = useState("");
  const [recoveryToken, setRecoveryToken] = useState("");
  const [mode, setMode] = useState(null); // "login" | "reset" | null
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [fieldError, setFieldError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const sendCode = async () => {
    setError("");
    setInfo("");
    setDevCode("");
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
      setInfo(res.message || "Check your email for a 6-digit code.");
      if (res.data?.devCode) setDevCode(res.data.devCode);
      setStep(STEPS.CODE);
      setCode("");
    } catch (err) {
      setError(err.message || "Could not send code");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    const trimmed = code.trim();
    if (!/^\d{6}$/.test(trimmed)) {
      setFieldError("Enter the 6-digit code");
      return;
    }
    setFieldError("");
    setSubmitting(true);
    try {
      const res = await authApi.verifyOtp({
        email: email.trim().toLowerCase(),
        code: trimmed,
      });
      setRecoveryToken(res.data.recoveryToken);
      setMode(null);
      setStep(STEPS.ACTION);
      setInfo("Code verified. Choose how to continue.");
    } catch (err) {
      setError(err.message || "Invalid code");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoginNow = async () => {
    setError("");
    setSubmitting(true);
    try {
      const res = await authApi.recoveryLogin({ recoveryToken });
      applyAuthSession(res.data.token, res.data.user);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message || "Could not log in");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    const errors = {};
    const passwordError = validatePassword(password, { isRegister: true });
    const confirmError = validateConfirmPassword(password, confirmPassword);
    if (passwordError) errors.password = passwordError;
    if (confirmError) errors.confirmPassword = confirmError;
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;

    setSubmitting(true);
    try {
      const res = await authApi.resetPassword({ recoveryToken, password });
      applyAuthSession(res.data.token, res.data.user);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message || "Could not reset password");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-linkedin-bg flex items-center justify-center px-4 py-8">
      <div className="bg-cream-card rounded-2xl border border-linkedin-border p-8 w-full max-w-[420px] shadow-xl shadow-black/30">
        <h2 className="text-2xl font-semibold text-center mb-2 text-linkedin-text">
          {step === STEPS.ACTION ? "Account recovery" : "Forgot password"}
        </h2>
        <p className="text-sm text-linkedin-muted text-center mb-6">
          {step === STEPS.EMAIL &&
            "Enter your registered email. We will send a 6-digit code to your inbox."}
          {step === STEPS.CODE &&
            "Open your email inbox (and Spam folder), then enter the 6-digit code."}
          {step === STEPS.ACTION &&
            "Log in now, or set a new password first."}
        </p>

        {error && (
          <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2 mb-4 space-y-2">
            <p>{error}</p>
            {step === STEPS.EMAIL && (
              <button
                type="button"
                onClick={sendCode}
                className="text-xs font-medium text-linkedin-blue hover:underline"
              >
                Retry
              </button>
            )}
          </div>
        )}

        {info && (
          <p className="text-sm text-linkedin-text bg-cream-highlight border border-linkedin-border rounded-lg px-3 py-2 mb-4">
            {info}
          </p>
        )}

        {devCode && step === STEPS.CODE && (
          <p className="text-sm text-amber-200 bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-2 mb-4">
            Dev mode only — code:{" "}
            <span className="font-bold tracking-widest">{devCode}</span>
          </p>
        )}

        {step === STEPS.EMAIL && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendCode();
            }}
            className="space-y-4"
            noValidate
          >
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
              {submitting ? "Sending..." : "Send code"}
            </button>
          </form>
        )}

        {step === STEPS.CODE && (
          <form onSubmit={handleVerify} className="space-y-4" noValidate>
            <div>
              <label htmlFor="code" className="block text-sm font-medium mb-1.5 text-linkedin-text">
                Verification code
              </label>
              <input
                id="code"
                type="text"
                inputMode="numeric"
                pattern="\d{6}"
                maxLength={6}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.replace(/\D/g, "").slice(0, 6));
                  setFieldError("");
                }}
                placeholder="6-digit code"
                autoComplete="one-time-code"
                className={`input-field tracking-widest text-center text-lg ${fieldError ? "border-danger ring-1 ring-danger/30" : ""}`}
              />
              {fieldError && <p className="text-xs text-red-400 mt-1">{fieldError}</p>}
            </div>
            <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5 rounded-lg">
              {submitting ? "Verifying..." : "Verify code"}
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={sendCode}
              className="w-full text-sm text-linkedin-blue hover:underline"
            >
              Resend code
            </button>
            <button
              type="button"
              onClick={() => {
                setStep(STEPS.EMAIL);
                setCode("");
                setDevCode("");
                setError("");
                setInfo("");
              }}
              className="w-full text-sm text-linkedin-muted hover:underline"
            >
              Change email
            </button>
          </form>
        )}

        {step === STEPS.ACTION && !mode && (
          <div className="space-y-3">
            <button
              type="button"
              disabled={submitting}
              onClick={handleLoginNow}
              className="btn-primary w-full py-2.5 rounded-lg"
            >
              {submitting ? "Signing in..." : "Login now"}
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => setMode("reset")}
              className="w-full py-2.5 rounded-lg border border-linkedin-border text-sm font-semibold text-linkedin-text hover:bg-cream-highlight"
            >
              Reset password
            </button>
          </div>
        )}

        {step === STEPS.ACTION && mode === "reset" && (
          <form onSubmit={handleResetPassword} className="space-y-4" noValidate>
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
                  setFieldErrors((p) => ({ ...p, password: undefined }));
                }}
                placeholder="Min. 6 chars, letter + number"
                autoComplete="new-password"
                className={`input-field ${fieldErrors.password ? "border-danger ring-1 ring-danger/30" : ""}`}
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
                  setFieldErrors((p) => ({ ...p, confirmPassword: undefined }));
                }}
                placeholder="Re-enter password"
                autoComplete="new-password"
                className={`input-field ${fieldErrors.confirmPassword ? "border-danger ring-1 ring-danger/30" : ""}`}
              />
              {fieldErrors.confirmPassword && (
                <p className="text-xs text-red-400 mt-1">{fieldErrors.confirmPassword}</p>
              )}
            </div>
            <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5 rounded-lg">
              {submitting ? "Saving..." : "Save password & login"}
            </button>
            <button
              type="button"
              onClick={() => setMode(null)}
              className="w-full text-sm text-linkedin-muted hover:underline"
            >
              Back
            </button>
          </form>
        )}

        <p className="text-sm text-center mt-6 text-linkedin-muted">
          <Link to="/login" className="text-linkedin-blue hover:underline font-medium">
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
