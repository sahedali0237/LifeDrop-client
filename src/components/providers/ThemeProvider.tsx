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
 */
export function ThemeProvider({
  children,
  ...props
}: ThemeProviderProps) {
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
