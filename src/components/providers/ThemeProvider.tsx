"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ThemeProviderProps } from "next-themes";

/**
 * Application theme provider.
 *
 * Configured with:
 * - attribute="class"     -> writes the theme to the <html> class attribute
 * - defaultTheme="system" -> respects the OS preference when no theme is set
 * - enableSystem          -> listens for OS theme changes
 *
 * Wrap the root layout with this component.
 *
 * Implementation note:
 * next-themes injects a <script> tag (system-theme / FOUC
 * prevention) into its own component tree via dangerouslySetInnerHTML.
 * We only render NextThemesProvider on the client (window available)
 * to prevent the script from being injected during server rendering.
 * Dark/light toggling and system theme detection continue to work on the client.
 */
export function ThemeProvider({
  children,
  ...props
}: ThemeProviderProps) {
  // During server-side rendering, window is undefined, so we render only
  // children to prevent next-themes' <script> injection from entering
  // the SSR render tree. After client hydration, window is available and
  // NextThemesProvider mounts and applies the theme (respecting the
  // system preference).
  if (typeof window === "undefined") {
    return <>{children}</>;
  }

  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      {...props}
    >
      {children}
    </NextThemesProvider>
  );
}