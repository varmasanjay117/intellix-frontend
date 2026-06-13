"use client";

import { useEffect } from "react";
import { useThemeStore } from "@/store/theme.store";

// ─────────────────────────────────────────────────────────────────────────────
// ThemeProvider
//
// Hydrates the theme store from localStorage on mount and keeps the resolved
// theme in sync with the OS preference while in `system` mode.
// ─────────────────────────────────────────────────────────────────────────────

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const initTheme = useThemeStore((s) => s.initTheme);
  const syncSystem = useThemeStore((s) => s.syncSystem);

  useEffect(() => {
    initTheme();
  }, [initTheme]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", syncSystem);
    return () => mq.removeEventListener("change", syncSystem);
  }, [syncSystem]);

  return <>{children}</>;
}
