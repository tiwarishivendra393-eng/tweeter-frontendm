/**
 * Format an ISO date string into a relative time label (e.g. "2h ago").
 */
export function formatRelativeTime(isoString) {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

/**
 * Format a date string for job postings.
 */
export function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Format an ISO date string with date and time (e.g. "Jun 25, 2026, 3:45 PM").
 */
export function formatDateTime(isoString) {
  return new Date(isoString).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/**
 * Get the currently logged-in user from sessionStorage.
 */
export function getCurrentUser() {
  const stored = sessionStorage.getItem("currentUser");
  return stored ? JSON.parse(stored) : null;
}

/**
 * Store the logged-in user in sessionStorage.
 */
export function setCurrentUser(user) {
  sessionStorage.setItem("currentUser", JSON.stringify(user));
}

/**
 * Clear the logged-in user from sessionStorage.
 */
export function clearCurrentUser() {
  sessionStorage.removeItem("currentUser");
}
