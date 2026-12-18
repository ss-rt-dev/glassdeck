import type { Metadata, Viewport } from "next";
import "./globals.css";
import Providers from "@/components/Providers";

export const metadata: Metadata = {
  title: "GlassDeck – Web Presentations",
  description: "Moderne Web-Präsentationen mit Glassmorphism. Läuft auf Vercel.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#050505",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="de">
      <body>
        <div className="bg-layer" />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
