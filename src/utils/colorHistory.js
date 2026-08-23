const COLOR_HISTORY_KEY = "quiltbox-color-history";

export function loadColorHistory() {
  if (typeof window === "undefined") return [];
  const saved = window.localStorage.getItem(COLOR_HISTORY_KEY);
  return saved ? JSON.parse(saved) : [];
}

export function saveColorHistory(colors) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(COLOR_HISTORY_KEY, JSON.stringify(colors));
}

export function clearColorHistory() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(COLOR_HISTORY_KEY);
}
