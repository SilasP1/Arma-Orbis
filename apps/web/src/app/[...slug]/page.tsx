import { notFound } from "next/navigation";
import { Workspace } from "@/components/workspace";
import type { WorkspaceSection } from "@/lib/demo";

const routeSections: Record<string, WorkspaceSection> = {
  programs: "programs",
  companies: "companies",
  government: "government",
  contracts: "contracts",
  briefings: "briefings",
  saved: "saved",
  watchlist: "watchlist",
  methodology: "methodology",
  // Preserve the prototype's earlier URLs as aliases into the new workspace.
  briefing: "briefings",
  countries: "explore",
  forces: "explore",
  equipment: "explore",
  events: "briefings",
  industry: "companies",
  procurement: "contracts",
  markets: "contracts",
  archive: "briefings",
  settings: "methodology",
};

export function generateStaticParams() {
  return Object.keys(routeSections).map((slug) => ({ slug: [slug] }));
}

export default async function SectionPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  if (slug.length !== 1) notFound();
  const section = routeSections[slug[0]];
  if (!section) notFound();
  return <Workspace key={section} initialSection={section} />;
}
