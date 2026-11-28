export type DemoEvent = {
  id: string;
  title: string;
  category: string;
  location: string;
  coordinates: [number, number];
  occurredAt: string;
  verification: "synthetic";
  summary: string;
};

// Every item below is invented for interface demonstration. Coordinates are intentionally coarse.
export const demoEvents: DemoEvent[] = [
  { id: "demo-001", title: "Regional energy policy forum", category: "Policy", location: "North Atlantic (synthetic)", coordinates: [-18, 52], occurredAt: "2026-11-26", verification: "synthetic", summary: "Synthetic example showing an event and its source assessment workflow." },
  { id: "demo-002", title: "Maritime resilience workshop", category: "Geopolitical", location: "Western Pacific (synthetic)", coordinates: [145, 20], occurredAt: "2026-11-24", verification: "synthetic", summary: "Synthetic example for map layers and timeline filtering." },
  { id: "demo-003", title: "Industrial supply-chain roundtable", category: "Industry", location: "Central Europe (synthetic)", coordinates: [12, 48], occurredAt: "2026-11-21", verification: "synthetic", summary: "Synthetic example linking a public event to an industry category." },
  { id: "demo-004", title: "Procurement transparency briefing", category: "Procurement", location: "East Africa (synthetic)", coordinates: [37, 4], occurredAt: "2026-11-18", verification: "synthetic", summary: "Synthetic example of a public procurement announcement record." },
];

export const navItems = [
  ["Atlas", "/", "◉"], ["Briefing", "/briefing", "▤"], ["Countries", "/countries", "⌖"],
  ["Forces", "/forces", "⌁"], ["Equipment", "/equipment", "◇"], ["Events", "/events", "◷"],
  ["Industry", "/industry", "▦"], ["Procurement", "/procurement", "▧"], ["Markets", "/markets", "↗"],
  ["Archive", "/archive", "▣"], ["Watchlist", "/watchlist", "☆"], ["Methodology", "/methodology", "≡"], ["Settings", "/settings", "⚙"],
] as const;
