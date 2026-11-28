import type { Metadata } from "next";
import "maplibre-gl/dist/maplibre-gl.css";
import "./globals.css";
import { Analytics } from "@/components/analytics";

export const metadata: Metadata = {
  title: "Arma Orbis — Strategic Intelligence",
  description: "A source-aware view of public geopolitical, defense, and industrial developments.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><Analytics />{children}</body></html>;
}
