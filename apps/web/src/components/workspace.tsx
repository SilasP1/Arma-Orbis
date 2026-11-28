"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AtlasMap } from "@/components/atlas-map";
import { demoEvents, navItems } from "@/lib/demo";

function useUtcClock() {
  const [time, setTime] = useState("--:--:-- UTC");
  useEffect(() => {
    const update = () => setTime(new Date().toISOString().slice(11, 19) + " UTC");
    update(); const id = window.setInterval(update, 1000); return () => window.clearInterval(id);
  }, []);
  return time;
}

export function Workspace() {
  const time = useUtcClock();
  const [eventsVisible, setEventsVisible] = useState(true);
  const [query, setQuery] = useState("");
  const layers = ["Geopolitical events", "Defense policy", "Alliances", "Public institutions", "Historical posture", "Procurement", "Industrial activity", "Economic developments"];
  const filteredEvents = demoEvents.filter((event) => `${event.title} ${event.category} ${event.location}`.toLowerCase().includes(query.toLowerCase()));

  return <main className="flex h-screen min-h-[640px] flex-col overflow-hidden bg-[var(--bg)]">
    <header className="flex h-[58px] shrink-0 items-center gap-5 border-b border-[var(--border)] bg-[#0e1721] px-4">
      <Link className="flex min-w-[208px] items-center gap-3 no-underline" href="/">
        <span className="grid h-8 w-8 place-items-center border border-[var(--accent)] text-[var(--accent)]">AO</span>
        <span><strong className="block text-[12px] tracking-[.22em] text-[var(--text)]">ARMA ORBIS</strong><small className="text-[9px] tracking-[.12em] text-[var(--muted)]">STRATEGIC INTELLIGENCE</small></span>
      </Link>
      <label className="flex h-8 max-w-[460px] flex-1 items-center gap-2 border border-[var(--border)] bg-[var(--bg)] px-3 text-[var(--muted)]"><span>⌕</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search public events" className="w-full bg-transparent text-xs text-[var(--text)] outline-none placeholder:text-[var(--muted)]" /><kbd className="whitespace-nowrap border border-[var(--border)] px-1.5 py-0.5 text-[9px]">/</kbd></label>
      <div className="ml-auto flex items-center gap-5 text-[10px]"><span className="mono text-[var(--text)]">{time}</span><span className="flex items-center gap-2 text-[var(--muted)]"><i className="h-1.5 w-1.5 rounded-full bg-[var(--green)]" />DEMO DATA</span><button className="text-[var(--muted)]" aria-label="Notifications">♧</button><button className="grid h-7 w-7 place-items-center border border-[var(--border)] text-[10px]">SP</button></div>
    </header>
    <div className="flex min-h-0 flex-1">
      <aside className="flex w-[192px] shrink-0 flex-col border-r border-[var(--border)] bg-[#0e1721] px-2 py-3 max-md:w-[54px]">
        <div className="px-3 pb-3 text-[9px] font-semibold tracking-[.16em] text-[var(--muted)] max-md:hidden">WORKSPACE</div>
        <nav className="space-y-0.5">{navItems.map(([name, href, icon]) => <Link key={name} href={href} title={name} className={`flex h-8 items-center gap-3 px-3 text-[11px] no-underline ${name === "Atlas" ? "border-l-2 border-[var(--accent)] bg-[#1b2835] text-[var(--text)]" : "border-l-2 border-transparent text-[var(--muted)] hover:bg-[#16222e] hover:text-[var(--text)]"}`}><span className="w-4 text-center text-sm">{icon}</span><span className="max-md:hidden">{name}</span></Link>)}</nav>
        <div className="mt-auto border-t border-[var(--border)] px-3 pt-3 text-[9px] leading-4 text-[var(--muted)] max-md:hidden">V0.0 · LOCAL PROTOTYPE<br/><span className="text-[var(--amber)]">SYNTHETIC RECORDS ONLY</span></div>
      </aside>
      <section className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-[48px] shrink-0 items-center justify-between border-b border-[var(--border)] px-4"><div><span className="text-[10px] tracking-[.14em] text-[var(--muted)]">ATLAS</span><span className="mx-2 text-[var(--border)]">/</span><span className="text-xs">Global overview</span></div><div className="flex items-center gap-2"><span className="text-[10px] text-[var(--muted)]">AS OF</span><input type="date" defaultValue="2026-11-28" className="h-7 border border-[var(--border)] bg-[var(--surface)] px-2 text-[10px] text-[var(--text)]" /><button className="h-7 border border-[var(--border)] px-2 text-[10px] text-[var(--muted)]" onClick={() => window.dispatchEvent(new CustomEvent("atlas-reset"))}>RESET VIEW</button></div></div>
        <div className="relative min-h-0 flex-1 bg-[#101a24]"><AtlasMap eventsVisible={eventsVisible} /><div className="pointer-events-none absolute left-3 top-3 border border-[var(--border)] bg-[#101a24ee] px-3 py-2 text-[9px] tracking-[.12em] text-[var(--muted)]">WORLD · SYNTHETIC OBSERVATIONS</div><div className="absolute bottom-5 left-3 border border-[var(--border)] bg-[#101a24ee] p-3"><div className="mb-2 text-[9px] font-semibold tracking-[.12em] text-[var(--muted)]">LAYERS</div><div className="grid grid-cols-2 gap-x-4 gap-y-1.5">{layers.map((layer) => <label key={layer} className="flex items-center gap-2 whitespace-nowrap text-[10px] text-[var(--text)]"><input type="checkbox" checked={layer === "Geopolitical events" && eventsVisible} disabled={layer !== "Geopolitical events"} onChange={() => setEventsVisible(!eventsVisible)} className="accent-[#c8ab78] disabled:opacity-40" />{layer}</label>)}</div><div className="mt-2 border-t border-[var(--border)] pt-2 text-[9px] text-[var(--muted)]">● Synthetic event · clustered</div></div><div className="absolute bottom-5 right-3 border border-[var(--border)] bg-[#101a24ee] px-3 py-2 text-[9px] text-[var(--muted)]">Map data © OpenStreetMap · OpenFreeMap</div></div>
        <div className="flex h-[30px] shrink-0 items-center justify-between border-t border-[var(--border)] bg-[#0e1721] px-3 text-[9px] text-[var(--muted)]"><span>HISTORICAL TIMELINE <span className="ml-2 text-[var(--accent)]">NOV 2026</span></span><span>DATE FILTER · 18 — 28 NOV</span><span className="mono">4 DEMONSTRATION EVENTS</span></div>
      </section>
      <aside className="flex w-[300px] shrink-0 flex-col border-l border-[var(--border)] bg-[#0e1721] max-lg:hidden"><div className="flex h-[48px] items-center justify-between border-b border-[var(--border)] px-4"><span className="text-[10px] font-semibold tracking-[.12em]">CONTEXT</span><button className="text-[var(--muted)]" aria-label="More context options">···</button></div><div className="border-b border-[var(--border)] p-4"><div className="mb-3 flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-[var(--amber)]"/><span className="text-[9px] tracking-[.12em] text-[var(--amber)]">DEMONSTRATION MODE</span></div><p className="m-0 text-[11px] leading-5 text-[var(--muted)]">This workspace contains invented records for interface testing. It does not report current military activity or real events.</p></div><div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3"><span className="text-[10px] font-semibold tracking-[.12em]">RECENT RECORDS</span><span className="mono text-[10px] text-[var(--muted)]">{filteredEvents.length.toString().padStart(2,"0")}</span></div><div className="min-h-0 flex-1 overflow-auto">{filteredEvents.map((event) => <article key={event.id} className="border-b border-[var(--border)] px-4 py-3"><div className="mb-2 flex items-center justify-between"><span className="border border-[#6098bc55] px-1.5 py-0.5 text-[9px] text-[var(--blue)]">{event.category.toUpperCase()}</span><time className="mono text-[9px] text-[var(--muted)]">{event.occurredAt.slice(5)}</time></div><h2 className="mb-1 mt-0 text-[11px] font-medium">{event.title}</h2><div className="text-[10px] text-[var(--muted)]">{event.location}</div><div className="mt-2 text-[9px] text-[var(--amber)]">SYNTHETIC · UNVERIFIED EXAMPLE</div></article>)}</div><div className="border-t border-[var(--border)] px-4 py-3 text-[9px] leading-4 text-[var(--muted)]">Publication controls will be enforced by the API before live data is enabled.</div></aside>
    </div>
  </main>;
}
