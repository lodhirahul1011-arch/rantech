"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";

const subscribe = () => () => {};
export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  return (
    <div role="group" aria-label="Color theme" className="inline-flex gap-1 rounded-xl border border-border bg-surface p-1">
      {(["light", "dark", "system"] as const).map((value) => (
        <button
          key={value}
          type="button"
          disabled={!mounted}
          aria-pressed={mounted && theme === value}
          onClick={() => setTheme(value)}
          className="rounded-lg px-3 py-2 text-sm capitalize aria-pressed:bg-primary aria-pressed:text-primary-foreground disabled:opacity-50"
        >
          {value}
        </button>
      ))}
    </div>
  );
}
