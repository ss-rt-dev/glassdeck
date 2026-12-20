import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./editor.css";
import Providers from "@/components/Providers";

export const metadata: Metadata = {
  title: "GlassDeck (Beta) – Web Presentations",
  description:
    "GlassDeck is in public beta. Browser presentations by students, for students — edit, present, save.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#07090d",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <div className="bg-layer" />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
