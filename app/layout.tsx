import "../styles/globals.css";
import type { Metadata, Viewport } from "next";
import { Providers } from "../components/Providers";

export const metadata: Metadata = {
  title: { default: "Learn2Earn — Virtual Agricultural Practical Learning Hub", template: "%s · Learn2Earn" },
  description: "Practical agriculture for Kenyan Grade 7–9 learners: short lessons, demonstrations, scenario assessments and progress tracking for students, teachers and parents.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Learn2Earn" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#084114" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-surface focus:p-3">Skip to content</a>
        <Providers>
          <div id="main" className="page-enter">{children}</div>
        </Providers>
      </body>
    </html>
  );
}
