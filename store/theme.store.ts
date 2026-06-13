"use client";

import { create } from "zustand";

// ─────────────────────────────────────────────────────────────────────────────
// Theme store
//
// Manages the light / dark / system colour theme. The resolved theme is applied
// by toggling the `dark` class on <html> (see app/globals.css → `.dark`).
//
// The selected theme is persisted under a plain localStorage key so the inline
// no-flash script in app/layout.tsx can read it before first paint.
// ─────────────────────────────────────────────────────────────────────────────

export type Theme = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export const THEME_STORAGE_KEY = "intellix-theme";

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function resolve(theme: Theme): ResolvedTheme {
  return theme === "system" ? getSystemTheme() : theme;
}

function applyTheme(theme: Theme): ResolvedTheme {
  const resolved = resolve(theme);
  if (typeof document !== "undefined") {
    document.documentElement.classList.toggle("dark", resolved === "dark");
    document.documentElement.style.colorScheme = resolved;
  }
  return resolved;
}

interface ThemeStore {
  theme: Theme;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: Theme) => void;
  /** Read the persisted preference and apply it. Called once on mount. */
  initTheme: () => void;
  /** Re-resolve while in `system` mode (OS preference changed). */
  syncSystem: () => void;
}

export const useThemeStore = create<ThemeStore>((set, get) => ({
  theme: "system",
  resolvedTheme: "light",

  setTheme: (theme) => {
    if (typeof window !== "undefined") {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    }
    set({ theme, resolvedTheme: applyTheme(theme) });
  },

  initTheme: () => {
    const stored =
      typeof window !== "undefined"
        ? (localStorage.getItem(THEME_STORAGE_KEY) as Theme | null)
        : null;
    const theme: Theme =
      stored === "light" || stored === "dark" || stored === "system"
        ? stored
        : "system";
    set({ theme, resolvedTheme: applyTheme(theme) });
  },

  syncSystem: () => {
    if (get().theme === "system") {
      set({ resolvedTheme: applyTheme("system") });
    }
  },
}));
