import "@copilotkit/react-core/v2/styles.css";
import "@repo/ui/styles.css";
import "./globals.css";

export const metadata = { title: "Agent boilerplate" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
