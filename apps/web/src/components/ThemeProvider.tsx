"use client";

import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";
import { ThemeToggle } from "@repo/ui/theme";

export function ThemeProvider(props: React.ComponentProps<typeof NextThemesProvider>) {
  return <NextThemesProvider {...props} />;
}

/** The ui package's ThemeToggle, connected to next-themes. */
export function AppThemeToggle() {
  const { theme, setTheme } = useTheme();
  return <ThemeToggle theme={theme} onThemeChange={setTheme} />;
}
