export const REFRESH_BADGES_EVENT = "refresh-badges";

export function dispatchRefreshBadges() {
  window.dispatchEvent(new Event(REFRESH_BADGES_EVENT));
}
