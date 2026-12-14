"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { trackEvent } from "@/lib/analytics";

const iconClass =
  "col-start-1 row-start-1 size-4 transition-[opacity,rotate,scale,filter] duration-200 ease-out";

/**
 * The icon swap is driven by the `data-theme` attribute in CSS, so the button
 * renders the same markup on the server and the client (no mounted flag).
 */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      aria-label="Toggle color theme"
      onClick={() => {
        const next = resolvedTheme === "dark" ? "light" : "dark";
        setTheme(next);
        trackEvent("theme_toggle", { theme: next });
      }}
      className={`control grid place-items-center rounded-md p-2 select-none ${className}`}
    >
      <Sun
        aria-hidden
        strokeWidth={1.5}
        className={`${iconClass} dark:-rotate-45 dark:scale-75 dark:opacity-0 dark:blur-[2px]`}
      />
      <Moon
        aria-hidden
        strokeWidth={1.5}
        className={`${iconClass} rotate-45 scale-75 opacity-0 blur-[2px] dark:rotate-0 dark:scale-100 dark:opacity-100 dark:blur-none`}
      />
    </button>
  );
}
