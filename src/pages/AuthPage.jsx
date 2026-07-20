import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  validateEmail,
  validatePassword,
  validateName,
  validateConfirmPassword,
  validateUsername,
} from "../utils/validateAuth";

export default function AuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const isRegister = location.pathname === "/register";
  const { login, register } = useAuth();

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validateForm = () => {
    const errors = {};
    const emailError = validateEmail(email);
    const passwordError = validatePassword(password, { isRegister });

    if (emailError) errors.email = emailError;
    if (passwordError) errors.password = passwordError;

    if (isRegister) {
      const nameError = validateName(name);
      const usernameError = validateUsername(username);
      const confirmError = validateConfirmPassword(password, confirmPassword);
      if (nameError) errors.name = nameError;
      if (usernameError) errors.username = usernameError;
      if (confirmError) errors.confirmPassword = confirmError;
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!validateForm()) return;

    setSubmitting(true);
    const normalizedEmail = email.trim().toLowerCase();

    try {
      if (isRegister) {
        await register(name.trim(), normalizedEmail, password, username);
      } else {
        await login(normalizedEmail, password);
      }
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message || (isRegister ? "Registration failed" : "Login failed"));
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (field) =>
    `input-field ${fieldErrors[field] ? "border-danger ring-1 ring-danger/30" : ""}`;

  return (
    <div className="min-h-screen bg-linkedin-bg flex">
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-center px-16 xl:px-24 border-r border-linkedin-border">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-linkedin-blue rounded-xl flex items-center justify-center shadow-lg shadow-linkedin-blue/30">
            <span className="text-white font-bold text-2xl leading-none">in</span>
          </div>
          <span className="text-2xl font-bold text-linkedin-text tracking-tight">LinkedIn</span>
        </div>
        <h1 className="text-4xl font-bold text-linkedin-text leading-tight mb-4">
          Build your professional network
        </h1>
        <p className="text-lg text-linkedin-muted max-w-md">
          Connect with colleagues, discover opportunities, and share insights with your community.
        </p>
        <div className="mt-10 grid grid-cols-3 gap-4 max-w-md">
          {["Network", "Jobs", "Messaging"].map((item) => (
            <div
              key={item}
              className="bg-cream-card border border-linkedin-border rounded-xl p-4 text-center"
            >
              <p className="text-sm font-semibold text-linkedin-text">{item}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        <div className="lg:hidden flex items-center gap-2 mb-8">
          <div className="w-10 h-10 bg-linkedin-blue rounded-xl flex items-center justify-center">
            <span className="text-white font-bold text-xl leading-none">in</span>
          </div>
          <span className="text-xl font-bold text-linkedin-text">LinkedIn</span>
        </div>

        <div className="bg-cream-card rounded-2xl border border-linkedin-border p-8 w-full max-w-[420px] shadow-xl shadow-black/30">
          <h2 className="text-2xl font-semibold text-center mb-2 text-linkedin-text">
            {isRegister ? "Create account" : "Sign in"}
          </h2>
          <p className="text-sm text-linkedin-muted text-center mb-6">
            {isRegister
              ? "Join your professional community"
              : "Stay updated on your professional world"}
          </p>

          <div className="flex rounded-lg bg-cream-highlight p-1 mb-6">
            <Link
              to="/login"
              className={`flex-1 text-center py-2 text-sm font-semibold rounded-md transition-colors ${
                !isRegister
                  ? "bg-cream-card text-linkedin-blue shadow-sm"
                  : "text-linkedin-muted hover:text-linkedin-text"
              }`}
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className={`flex-1 text-center py-2 text-sm font-semibold rounded-md transition-colors ${
                isRegister
                  ? "bg-cream-card text-linkedin-blue shadow-sm"
                  : "text-linkedin-muted hover:text-linkedin-text"
              }`}
            >
              Sign up
            </Link>
          </div>

          {error && (
            <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2 mb-4">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {isRegister && (
              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-1.5 text-linkedin-text">
                  Full name
                </label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  placeholder="Jane Doe"
                  autoComplete="name"
                  className={inputClass("name")}
                />
                {fieldErrors.name && (
                  <p className="text-xs text-red-400 mt-1">{fieldErrors.name}</p>
                )}
              </div>
            )}

            {isRegister && (
              <div>
                <label htmlFor="username" className="block text-sm font-medium mb-1.5 text-linkedin-text">
                  Username
                </label>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value.toLowerCase().replace(/\s/g, "_"));
                    setFieldErrors((prev) => ({ ...prev, username: undefined }));
                  }}
                  placeholder="e.g. shivendra393"
                  autoComplete="username"
                  className={inputClass("username")}
                />
                <p className="text-[11px] text-linkedin-muted mt-1">
                  3–20 characters · letters, numbers, underscore · must be unique
                </p>
                {fieldErrors.username && (
                  <p className="text-xs text-red-400 mt-1">{fieldErrors.username}</p>
                )}
              </div>
            )}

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
                  setFieldErrors((prev) => ({ ...prev, email: undefined }));
                }}
                placeholder="you@example.com"
                autoComplete="email"
                className={inputClass("email")}
              />
              {fieldErrors.email && (
                <p className="text-xs text-red-400 mt-1">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium mb-1.5 text-linkedin-text">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }}
                placeholder={isRegister ? "Min. 6 chars, letter + number" : "Your password"}
                autoComplete={isRegister ? "new-password" : "current-password"}
                className={inputClass("password")}
              />
              {fieldErrors.password && (
                <p className="text-xs text-red-400 mt-1">{fieldErrors.password}</p>
              )}
              {!isRegister && (
                <div className="mt-1.5 text-right">
                  <Link
                    to="/forgot-password"
                    className="text-xs text-linkedin-blue hover:underline font-medium"
                  >
                    Forgot password?
                  </Link>
                </div>
              )}
            </div>

            {isRegister && (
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
            )}

            <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5 rounded-lg">
              {submitting
                ? isRegister
                  ? "Creating account..."
                  : "Signing in..."
                : isRegister
                  ? "Create account"
                  : "Sign in"}
            </button>
          </form>

          <hr className="my-6 border-linkedin-border" />

          <p className="text-xs text-linkedin-muted text-center">
            Demo: sarah.johnson@email.com / password123
          </p>
        </div>
      </div>
    </div>
  );
}
