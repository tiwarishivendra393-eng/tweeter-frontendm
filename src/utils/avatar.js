/**
 * Return a usable avatar URL. Falls back to ui-avatars initials when missing/invalid.
 */
export function getAvatarUrl(name, avatar) {
  const trimmed = typeof avatar === "string" ? avatar.trim() : "";
  if (trimmed && trimmed !== "null" && trimmed !== "undefined") {
    return trimmed;
  }
  const label = (name && String(name).trim()) || "User";
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(label)}&background=6366f1&color=fff&size=128`;
}
