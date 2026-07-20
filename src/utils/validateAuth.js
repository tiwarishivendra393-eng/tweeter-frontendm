export function validateEmail(email) {
  const trimmed = email.trim().toLowerCase();
  if (!trimmed) return "Email is required";
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!pattern.test(trimmed)) return "Enter a valid email address";
  return null;
}

export function validatePassword(password, { isRegister = false } = {}) {
  if (!password) return "Password is required";
  if (password.length < 6) return "Password must be at least 6 characters";
  if (isRegister && password.length > 72) return "Password is too long";
  if (isRegister && !/[a-zA-Z]/.test(password)) {
    return "Password must include at least one letter";
  }
  if (isRegister && !/[0-9]/.test(password)) {
    return "Password must include at least one number";
  }
  return null;
}

export function validateName(name) {
  const trimmed = name.trim();
  if (!trimmed) return "Full name is required";
  if (trimmed.length < 2) return "Name must be at least 2 characters";
  if (trimmed.length > 80) return "Name is too long";
  return null;
}

export function validateConfirmPassword(password, confirmPassword) {
  if (!confirmPassword) return "Please confirm your password";
  if (password !== confirmPassword) return "Passwords do not match";
  return null;
}

export function validateUsername(username) {
  const cleaned = String(username || "")
    .trim()
    .toLowerCase()
    .replace(/^@+/, "");
  if (!cleaned) return "Username is required";
  if (cleaned.length < 3) return "Username must be at least 3 characters";
  if (cleaned.length > 20) return "Username must be at most 20 characters";
  if (!/^[a-z0-9_]+$/.test(cleaned)) {
    return "Use only lowercase letters, numbers, and underscores";
  }
  return null;
}
