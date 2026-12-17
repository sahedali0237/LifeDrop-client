"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ThemeProviderProps } from "next-themes";
import { useEffect, useState } from "react";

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
 * next-themes v0.4.6 injects a <script> tag (system-theme / FOUC
 * prevention) into its own component tree via dangerouslySetInnerHTML.
 * React 19 emits "Encountered a script tag while rendering React
 * component" when that <script> is rendered during server-side rendering.
 *
 * NextThemesProvider is therefore mounted only on the client, after
 * hydration, so the <script> never enters the server render tree and the
 * warning does not occur. Dark/light toggling and system theme detection
 * continue to work on the client.
 */
export function ThemeProvider({
  children,
  ...props
}: ThemeProviderProps) {
  const [mounted, setMounted] = useState(false);

  // Mount NextThemesProvider only on the client. next-themes' <script>
  // injection is unsafe to render during React 19 server rendering, so we
  // defer it until after hydration. There is no render-time way to know
  // whether we are hydrating, so client-only mount detection intentionally
  // sets state in an effect (the standard React pattern for this).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  // During server-side rendering (mounted === false) render only the
  // children so next-themes' <script> injection never reaches the server
  // render tree. After client hydration, NextThemesProvider mounts and
  // applies the theme (respecting the system preference).
  if (!mounted) {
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
