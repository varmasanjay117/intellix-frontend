"use client";

import { Sun, Moon, Monitor, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useThemeStore, type Theme } from "@/store/theme.store";

const OPTIONS: { value: Theme; label: string; description: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", description: "Always use the light theme", icon: Sun },
  { value: "dark", label: "Dark", description: "Always use the dark theme", icon: Moon },
  { value: "system", label: "System", description: "Match your device setting", icon: Monitor },
];

export function ThemeOptions() {
  const theme = useThemeStore((s) => s.theme);
  const setTheme = useThemeStore((s) => s.setTheme);

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {OPTIONS.map(({ value, label, description, icon: Icon }) => {
        const active = theme === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => setTheme(value)}
            aria-pressed={active}
            className={cn(
              "group relative flex flex-col items-start gap-3 rounded-lg border p-4 text-left transition-all duration-200",
              active
                ? "border-primary bg-accent/60 shadow-sm"
                : "border-border bg-background hover:border-primary/40 hover:bg-accent/30",
            )}
          >
            {active && (
              <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Check className="size-3" />
              </span>
            )}
            <span
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-md border transition-colors",
                active
                  ? "border-primary/30 bg-primary/10 text-primary"
                  : "border-border bg-muted/60 text-muted-foreground group-hover:text-foreground",
              )}
            >
              <Icon className="size-5" />
            </span>
            <span>
              <span className="block text-sm font-medium text-foreground">{label}</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">{description}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
