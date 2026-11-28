import Link from "next/link";
import { notFound } from "next/navigation";
import { demoEvents } from "@/lib/demo";

const titles: Record<string, string> = {
  briefing: "Briefing", countries: "Countries", forces: "Forces", equipment: "Equipment",
  events: "Events", industry: "Industry", procurement: "Procurement", markets: "Markets",
  archive: "Archive", watchlist: "Watchlist", methodology: "Methodology", settings: "Settings",
};

export function generateStaticParams() {
  const sections = [
    "briefing", "countries", "forces", "equipment", "events", "industry",
    "procurement", "markets", "archive", "watchlist", "methodology", "settings",
  ];
  const countrySlugs = ["example-republic", "demo-federation"];
  const eventIds = ["demo-001", "demo-002", "demo-003", "demo-004"];
  return [
    ...sections.map((section) => ({ slug: [section] })),
    ...countrySlugs.map((country) => ({ slug: ["countries", country] })),
    ...eventIds.map((id) => ({ slug: ["events", id] })),
  ];
}

export default async function SectionPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const section = slug[0] ?? "";
  if (!titles[section]) notFound();

  if (section === "countries" && slug.length === 1) return <Page title="Countries" eyebrow="REFERENCE DATA">
    <p>Demonstration profiles use invented entities. Public country data is not connected yet.</p>
    <div className="mt-5 grid max-w-3xl gap-2 sm:grid-cols-2">{["Example Republic", "Demo Federation"].map((name) => <div className="border border-[var(--border)] bg-[var(--surface)] p-4" key={name}><span className="text-[9px] text-[var(--amber)]">SYNTHETIC PROFILE</span><h2 className="mb-1 mt-2 text-sm">{name}</h2><p className="m-0 text-[11px] text-[var(--muted)]">Interface sample only. No real country assessment is attached.</p></div>)}</div>
  </Page>;

  if (section === "countries" && slug.length === 2) {
    const country = [{ name: "Example Republic", slug: "example-republic" }, { name: "Demo Federation", slug: "demo-federation" }].find((item) => item.slug === slug[1]);
    if (!country) notFound();
    return <Page title={country.name} eyebrow="SYNTHETIC COUNTRY PROFILE"><div className="max-w-xl border border-[var(--border)] bg-[var(--surface)] p-5"><span className="text-[9px] text-[var(--amber)]">SYNTHETIC · NOT A REAL COUNTRY</span><p className="mb-0 mt-4 leading-5 text-[var(--muted)]">Example profile for testing page structure. No real-world assessment, institution, or force data is included.</p></div></Page>;
  }

  if (section === "events" && slug.length === 1) return <Page title="Events" eyebrow="PUBLIC RECORDS">
    <p>All entries are synthetic examples for testing the event, source, and verification workflow.</p>
    <div className="mt-5 max-w-3xl">{demoEvents.map((event) => <Link href={`/events/${event.id}`} key={event.id} className="block border-b border-[var(--border)] px-3 py-4 text-inherit no-underline hover:bg-[var(--surface)]"><div className="flex justify-between"><strong>{event.title}</strong><time className="mono text-[10px] text-[var(--muted)]">{event.occurredAt}</time></div><div className="mt-2 text-[10px] text-[var(--muted)]">{event.category} · {event.location}</div><div className="mt-2 text-[9px] text-[var(--amber)]">SYNTHETIC · NOT A REAL EVENT</div></Link>)}</div>
  </Page>;

  if (section === "events" && slug.length === 2) {
    const event = demoEvents.find((item) => item.id === slug[1]);
    if (!event) notFound();
    return <Page title={event.title} eyebrow="EVENT RECORD"><div className="max-w-2xl border border-[var(--border)] bg-[var(--surface)] p-5"><span className="text-[9px] text-[var(--amber)]">SYNTHETIC EXAMPLE · UNVERIFIED</span><p className="mt-4 leading-6">{event.summary}</p><dl className="grid grid-cols-[130px_1fr] gap-y-3 text-[11px]"><dt className="text-[var(--muted)]">Category</dt><dd>{event.category}</dd><dt className="text-[var(--muted)]">Location</dt><dd>{event.location}</dd><dt className="text-[var(--muted)]">Occurred</dt><dd>{event.occurredAt} (day precision)</dd><dt className="text-[var(--muted)]">Assessment</dt><dd>Synthetic interface record</dd></dl></div></Page>;
  }

  if (section === "methodology") return <Page title="Methodology" eyebrow="HOW TO READ THE DATA"><div className="max-w-3xl space-y-5 text-[12px] leading-6 text-[var(--muted)]"><p className="text-[var(--text)]">Arma Orbis is designed to connect public events, sources, institutions, procurement, and industry context. This prototype uses synthetic data only.</p><section><h2 className="text-[var(--text)]">Source status</h2><p>Future records will link each material claim to dated source documents and show a verification classification. A source existing does not by itself make a claim confirmed.</p></section><section><h2 className="text-[var(--text)]">Dates</h2><p>Event time, report time, ingestion time, and the period a fact is valid are separate fields. Unknown dates stay unknown rather than being filled with an invented timestamp.</p></section><section><h2 className="text-[var(--text)]">Geographic safety</h2><p>Published maps will use coarse public geography and historical or aggregated information. Precise live locations, movements, routes, and predicted destinations for operational military assets are excluded.</p></section></div></Page>;

  if (slug.length > 1) notFound();
  return <Page title={titles[section]} eyebrow="DEVELOPMENT PLACEHOLDER"><div className="max-w-xl border border-[var(--border)] bg-[var(--surface)] p-5"><div className="text-[10px] text-[var(--amber)]">NOT IMPLEMENTED IN V0.0</div><p className="mb-0 mt-3 leading-5 text-[var(--muted)]">This route is reserved for future public information workflows. The prototype does not yet provide this functionality.</p></div></Page>;
}

function Page({ title, eyebrow, children }: { title: string; eyebrow: string; children: React.ReactNode }) {
  return <main className="min-h-screen bg-[var(--bg)] p-6 sm:p-10"><header className="mb-8 flex items-center justify-between border-b border-[var(--border)] pb-5"><Link href="/" className="text-xs tracking-[.18em] text-[var(--accent)] no-underline">ARMA ORBIS</Link><span className="text-[9px] text-[var(--amber)]">LOCAL PROTOTYPE · SYNTHETIC RECORDS</span></header><div className="text-[9px] tracking-[.16em] text-[var(--muted)]">{eyebrow}</div><h1 className="mb-3 mt-2 text-2xl font-medium">{title}</h1>{children}<Link href="/" className="mt-8 inline-block text-[11px] text-[var(--accent)]">← Return to atlas</Link></main>;
}
