"use client";

import { Sun, Moon } from "lucide-react";
import { useThemeStore } from "@/store/theme.store";

// Quick light/dark toggle for the header. Reflects (and writes) the same
// preference used by the Settings → Appearance section.
export function ThemeToggle() {
  const resolvedTheme = useThemeStore((s) => s.resolvedTheme);
  const setTheme = useThemeStore((s) => s.setTheme);

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className="flex h-8 w-8 cursor-pointer items-center justify-center text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
    >
      {isDark ? <Moon className="size-4.5" /> : <Sun className="size-4.5" />}
    </button>
  );
}
