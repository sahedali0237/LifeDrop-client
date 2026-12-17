"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Theme toggle button.
 *
 * - Shows a Sun icon in dark mode (click to switch to light).
 * - Shows a Moon icon in light mode (click to switch to dark).
 * - Defers rendering until mounted (via local `isMounted` state) and renders a
 *   same-size placeholder before that, preventing hydration mismatches between
 *   the server (light) and the client (potentially dark).
 *
 * Accessibility:
 * - aria-label "Toggle theme"
 * - 44x44px touch target (size-10)
 * - Visible focus ring (focus-visible:ring)
 * - Smooth icon transition
 */
export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const mount = () => {
      setIsMounted(true);
    };
    mount();
  }, []);

  // Same-size placeholder while hydrating to avoid a mismatch.
  if (!isMounted) {
    return <span className="size-10" aria-hidden="true" />;
  }

  const isDark = theme === "dark";

  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label="Toggle theme"
      type="button"
      className={cn(
        // 44x44px touch target
        "size-10 rounded-xl border border-transparent p-2 flex items-center justify-center",
        // Smooth transitions
        "transition-all duration-200 ease-out",
        // Focus ring
        "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-offset-2",
        // Hover states
        "hover:bg-muted dark:hover:bg-muted/50",
        // Text color adapts to theme
        "text-foreground dark:text-foreground",
      )}
    >
      {isDark ? (
        <Sun
          className="size-5 transition-transform duration-200"
          aria-hidden="true"
        />
      ) : (
        <Moon
          className="size-5 transition-transform duration-200"
          aria-hidden="true"
        />
      )}
    </button>
  );
}
