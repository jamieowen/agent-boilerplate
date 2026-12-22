import "@copilotkit/react-core/v2/styles.css";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

export const metadata = { title: "Agent boilerplate" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // next-themes sets the `dark` class on <html> before React hydrates.
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
