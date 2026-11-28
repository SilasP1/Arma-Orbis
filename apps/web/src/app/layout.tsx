import type { Metadata } from "next";
import "maplibre-gl/dist/maplibre-gl.css";
import "./globals.css";
import { Analytics } from "@/components/analytics";

export const metadata: Metadata = {
  title: "Arma Orbis — Public Intelligence Atlas",
  description: "Explore public geopolitical, defense, and industrial context through a user-built atlas. This prototype uses synthetic records.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><Analytics />{children}</body></html>;
}
