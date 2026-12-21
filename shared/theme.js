/**
 * Language Studio — Shared Theme Controller
 * Syncs light/dark theme across all language pages via a single localStorage key
 * ("studio_theme_v1"), with automatic one-time migration from "vervoeg_theme_v1".
 */
(function () {
  "use strict";

  const STORAGE_KEY = "studio_theme_v1";
  const LEGACY_KEYS = ["vervoeg_theme_v1"];

  function readStoredTheme(key) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      const parsed = raw.startsWith('"') ? JSON.parse(raw) : raw;
      return parsed === "dark" || parsed === "light" ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function writeStoredTheme(theme) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(theme));
    } catch (_) {
      // Ignore storage quota / private mode issues
    }
  }

  function getPreferredTheme() {
    const stored = readStoredTheme(STORAGE_KEY);
    if (stored) return stored;

    for (const legacyKey of LEGACY_KEYS) {
      const legacy = readStoredTheme(legacyKey);
      if (legacy) {
        writeStoredTheme(legacy);
        return legacy;
      }
    }

    const prefersDark =
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;
    return prefersDark ? "dark" : "light";
  }

  function apply(theme) {
    const next = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    return next;
  }

  function init() {
    return apply(getPreferredTheme());
  }

  function toggle() {
    const cur = document.documentElement.getAttribute("data-theme") || "light";
    const next = cur === "dark" ? "light" : "dark";
    apply(next);
    writeStoredTheme(next);
    return next;
  }

  window.StudioTheme = {
    STORAGE_KEY,
    get: () => document.documentElement.getAttribute("data-theme") || "light",
    apply,
    init,
    toggle
  };

  // Apply immediately to prevent light/dark flash on load
  init();

  // Keep theme synced across open tabs and language pages
  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY) {
      const updated = readStoredTheme(STORAGE_KEY);
      if (updated) apply(updated);
    }
  });
})();
