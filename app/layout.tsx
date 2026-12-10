import type { Metadata, Viewport } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "EcoTrack UTP",
  description: "Reporta y gestiona incidencias ambientales del Campus Central.",
  appleWebApp: { capable: true, title: "EcoTrack" },
};

// "cover" activa env(safe-area-inset-*) en celulares con muesca o barra de gestos.
export const viewport: Viewport = { themeColor: "#1f6b3f", viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${inter.variable} ${outfit.variable}`}>
      <body className="min-h-dvh font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
