import "../styles/globals.css";
import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import { Providers } from "../components/Providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-fraunces", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Learn2Earn — Virtual Agricultural Practical Learning Hub", template: "%s · Learn2Earn" },
  description: "Practical agriculture for Kenyan Grade 7–9 learners: short lessons, demonstrations, scenario assessments and progress tracking for students, teachers and parents.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Learn2Earn" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#173f32" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${fraunces.variable}`}>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-surface focus:p-3">Skip to content</a>
        <Providers>
          <div id="main" className="page-enter">{children}</div>
        </Providers>
      </body>
    </html>
  );
}
