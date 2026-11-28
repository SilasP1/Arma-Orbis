"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AtlasMap } from "@/components/atlas-map";
import {
  allDemoEntities,
  entityById,
  kindLabels,
  navItems,
  allRelationEdges,
  type DemoEntity,
  type EntityKind,
  type WorkspaceSection,
} from "@/lib/demo";
import { formatHistoricalDate } from "@/lib/f20-data";
import { F20ProgramProfile, HistoricalRecordDetail } from "@/components/f20-views";

type AtlasState = { focusId: string | null; pinnedIds: string[]; compareIds: string[] };
type SavedAtlas = { id: string; name: string; updatedAt: string; state: AtlasState };
type KindFilter = EntityKind | "all";

const EMPTY_ATLAS: AtlasState = { focusId: null, pinnedIds: [], compareIds: [] };
const ATLAS_STORAGE = "arma-orbis-atlas-v1";
const SAVED_STORAGE = "arma-orbis-saved-atlases-v1";
const RECENT_STORAGE = "arma-orbis-recent-v1";

const pageCopy: Record<WorkspaceSection, { eyebrow: string; title: string; description: string }> = {
  overview: {
    eyebrow: "PUBLIC INFORMATION WORKSPACE",
    title: "Build a view of what matters to you.",
    description: "Explore transparent synthetic fixtures and sourced historical records across programs, organizations, and industry.",
  },
  explore: {
    eyebrow: "OPEN ATLAS",
    title: "Explore the connected picture.",
    description: "Move between the map, records, and relationships while keeping your atlas context intact.",
  },
  programs: {
    eyebrow: "PROGRAMS & OPPORTUNITIES",
    title: "Follow a program into its network.",
    description: "Browse programs and opportunities, then connect them to organizations, sectors, and sourced records.",
  },
  companies: {
    eyebrow: "INDUSTRY DIRECTORY",
    title: "Explore company context.",
    description: "Explore companies through documented historical roles and clearly labeled synthetic examples.",
  },
  contracts: {
    eyebrow: "AWARDS & CONTRACTS",
    title: "Trace a synthetic award path.",
    description: "Compare proposals, competitions, agreements, notifications, and awards with their documented context.",
  },
  briefings: {
    eyebrow: "SYNTHETIC RECORDS",
    title: "Browse the demonstration feed.",
    description: "Sourced historical demo records and invented interface fixtures are labeled separately.",
  },
  saved: {
    eyebrow: "YOUR WORKSPACE",
    title: "Saved atlases.",
    description: "Saved atlases live in this browser only. They are not uploaded or shared.",
  },
  methodology: {
    eyebrow: "HOW TO READ THIS PROTOTYPE",
    title: "Methodology and data limits.",
    description: "The prototype combines a sourced historical F-20 demo with separate invented interface fixtures.",
  },
};

function kindClass(kind: EntityKind) {
  return `kind-tag kind-${kind}`;
}

function shortDate(value?: string) {
  if (!value) return "No date supplied";
  return new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`));
}

function entityDate(entity: DemoEntity) {
  return entity.dataset === "sourced_historical_demo"
    ? formatHistoricalDate(entity.date ? { start: entity.date, end: null, precision: entity.datePrecision ?? "unknown", local_time: null, timezone: null } : null)
    : shortDate(entity.date);
}

function validIds(values: string[]) {
  return values.filter((value) => entityById.has(value));
}

function connectedEntities(contextIds: string[]) {
  const output = new Map<string, string>();
  for (const id of contextIds) {
    const entity = entityById.get(id);
    for (const parentId of entity?.parentIds ?? []) {
      if (!output.has(parentId)) output.set(parentId, "Broader context");
    }
    for (const edge of allRelationEdges) {
      if (edge.from === id && !output.has(edge.to)) output.set(edge.to, edge.reason);
      if (edge.to === id && !output.has(edge.from)) output.set(edge.from, edge.reason);
    }
  }
  return output;
}

function sectionEntities(section: WorkspaceSection) {
  if (section === "companies") return allDemoEntities.filter((entity) => entity.kind === "company");
  if (section === "programs") return allDemoEntities.filter((entity) => ["program", "initiative", "opportunity"].includes(entity.kind));
  if (section === "contracts") return allDemoEntities.filter((entity) => ["contract", "opportunity"].includes(entity.kind));
  if (section === "briefings") return allDemoEntities.filter((entity) => entity.kind === "event");
  return allDemoEntities;
}

function AtlasContext({
  state,
  onFocus,
  onRemove,
  onClear,
  onUndo,
  canUndo,
  onSave,
  copyLink,
}: {
  state: AtlasState;
  onFocus: (id: string) => void;
  onRemove: (collection: "pinnedIds" | "compareIds", id: string) => void;
  onClear: () => void;
  onUndo: () => void;
  canUndo: boolean;
  onSave: () => void;
  copyLink: () => void;
}) {
  const focus = state.focusId ? entityById.get(state.focusId) : undefined;
  const pinned = validIds(state.pinnedIds).map((id) => entityById.get(id)).filter((item): item is DemoEntity => Boolean(item));
  const compared = validIds(state.compareIds).map((id) => entityById.get(id)).filter((item): item is DemoEntity => Boolean(item));

  return <section className="panel atlas-context" aria-labelledby="atlas-context-title">
    <div className="panel-heading">
      <div><p className="eyebrow">USER-BUILT CONTEXT</p><h2 id="atlas-context-title">Your atlas</h2></div>
      <span className="local-badge">LOCAL</span>
    </div>
    <p className="panel-subtitle">Add things as you explore. Nothing gets removed when you branch out.</p>
    <div className="atlas-bucket">
      <div className="bucket-label">CURRENT FOCUS</div>
      {focus ? <ContextChip entity={focus} active onOpen={() => onFocus(focus.id)} /> : <p className="empty-hint">No focus selected. Start anywhere in the atlas.</p>}
    </div>
    <div className="atlas-bucket">
      <div className="bucket-label">PINNED CONTEXT <span>{pinned.length}</span></div>
      {pinned.length ? <div className="chip-list">{pinned.map((entity) => <ContextChip key={entity.id} entity={entity} onOpen={() => onFocus(entity.id)} onRemove={() => onRemove("pinnedIds", entity.id)} />)}</div> : <p className="empty-hint">Pin entities you want to keep in view.</p>}
    </div>
    <div className="atlas-bucket">
      <div className="bucket-label">COMPARISON <span>{compared.length}</span></div>
      {compared.length ? <div className="chip-list">{compared.map((entity) => <ContextChip key={entity.id} entity={entity} onOpen={() => onFocus(entity.id)} onRemove={() => onRemove("compareIds", entity.id)} />)}</div> : <p className="empty-hint">Add items to compare them side by side.</p>}
    </div>
    <div className="context-actions">
      <button className="button button-quiet" onClick={onUndo} disabled={!canUndo}>Undo</button>
      <button className="button button-quiet" onClick={onClear} disabled={!focus && !pinned.length && !compared.length}>Clear atlas</button>
      <button className="button button-quiet" onClick={copyLink}>Copy link</button>
    </div>
    <button className="button button-primary save-current" onClick={onSave}>Save this atlas</button>
  </section>;
}

function ContextChip({ entity, active, onOpen, onRemove }: { entity: DemoEntity; active?: boolean; onOpen: () => void; onRemove?: () => void }) {
  return <div className={`context-chip ${active ? "context-chip-active" : ""}`}>
    <button className="chip-open" onClick={onOpen} title={`Focus ${entity.title}`}>
      <span className={kindClass(entity.kind)}>{kindLabels[entity.kind]}</span>
      <span className="chip-title">{entity.title}</span>
    </button>
    {onRemove && <button className="icon-button chip-remove" onClick={onRemove} aria-label={`Remove ${entity.title} from atlas`}>×</button>}
  </div>;
}

function EntityCard({
  entity,
  reason,
  focused,
  pinned,
  compared,
  onFocus,
  onPin,
  onCompare,
}: {
  entity: DemoEntity;
  reason?: string;
  focused: boolean;
  pinned: boolean;
  compared: boolean;
  onFocus: () => void;
  onPin: () => void;
  onCompare: () => void;
}) {
  return <article className={`record-card ${focused ? "record-card-active" : ""}`}>
    <div className="record-card-main">
      <div className="record-meta"><span className={kindClass(entity.kind)}>{kindLabels[entity.kind]}</span><span className={entity.synthetic ? "synthetic-label" : "historical-badge"}>{entity.synthetic ? "Synthetic example" : "Sourced historical demo"}</span>{entity.recordType && <span className="record-type-label">{entity.recordType.replaceAll("_", " ")}</span>}</div>
      <button className="record-title-button" onClick={onFocus} aria-pressed={focused}>{entity.title}</button>
      <p>{entity.summary}</p>
      {reason && <div className="relevance-note"><span aria-hidden="true">↳</span> {reason}</div>}
      {(entity.date || entity.location) && <div className="record-footer">{entity.date && <time>{entityDate(entity)}</time>}{entity.date && entity.location && <span>·</span>}{entity.location && <span>{entity.location}{entity.dataset === "sourced_historical_demo" ? ` · approximate ${entity.geographicPrecision ?? "location"} pin` : ""}</span>}</div>}
    </div>
    <div className="record-actions">
      <button className="button button-small" onClick={onFocus}>{focused ? "Focused" : "Focus"}</button>
      <button className={`button button-small ${pinned ? "button-selected" : ""}`} onClick={onPin} aria-pressed={pinned}>{pinned ? "Pinned" : "Pin"}</button>
      <button className={`button button-small ${compared ? "button-selected" : ""}`} onClick={onCompare} aria-pressed={compared}>{compared ? "Comparing" : "Compare"}</button>
    </div>
  </article>;
}

function DetailPanel({
  focus,
  contextIds,
  state,
  onFocus,
  onPin,
  onCompare,
  onBroaden,
  recordHref,
}: {
  focus?: DemoEntity;
  contextIds: string[];
  state: AtlasState;
  onFocus: (id: string) => void;
  onPin: (id: string) => void;
  onCompare: (id: string) => void;
  onBroaden: () => void;
  recordHref: (id: string) => string;
}) {
  const comparisons = state.compareIds.map((id) => entityById.get(id)).filter((entity): entity is DemoEntity => Boolean(entity));
  const related = [...connectedEntities(contextIds).entries()]
    .filter(([id]) => !contextIds.includes(id))
    .slice(0, 6)
    .map(([id, reason]) => ({ entity: entityById.get(id), reason }))
    .filter((entry): entry is { entity: DemoEntity; reason: string } => Boolean(entry.entity));

  return <aside className="panel detail-panel" aria-label="Selected record and related context">
    <div className="panel-heading"><div><p className="eyebrow">RECORD DETAILS</p><h2>{focus ? "In focus" : "Choose a starting point"}</h2></div></div>
    {focus ? <>
      <div className="detail-record">
        <div className="record-meta"><span className={kindClass(focus.kind)}>{kindLabels[focus.kind]}</span><span className="synthetic-label">Synthetic</span></div>
        <h3>{focus.title}</h3>
        <p>{focus.summary}</p>
        <div className="detail-facts">
          {focus.date && <div><span>Date</span><strong>{entityDate(focus)}</strong></div>}
          {focus.location && <div><span>Location precision</span><strong>{focus.location}{focus.dataset === "sourced_historical_demo" ? ` · approximate ${focus.geographicPrecision ?? "location"} pin` : ""}</strong></div>}
          <div><span>Source status</span><strong>{focus.synthetic ? "Synthetic interface fixture" : "Sourced historical demo"}</strong></div>
          <div><span>Verification</span><strong>{focus.synthetic ? "Not a real-world record" : focus.recordStatus?.replaceAll("_", " ") ?? "Historical source record"}</strong></div>
        </div>
        <div className="detail-action-row">
          <button className={`button button-small ${state.pinnedIds.includes(focus.id) ? "button-selected" : ""}`} onClick={() => onPin(focus.id)}>{state.pinnedIds.includes(focus.id) ? "Pinned to atlas" : "Pin to atlas"}</button>
          <button className={`button button-small ${state.compareIds.includes(focus.id) ? "button-selected" : ""}`} onClick={() => onCompare(focus.id)}>{state.compareIds.includes(focus.id) ? "In comparison" : "Compare"}</button>
        </div>
        {focus.id === "program-f20" && <Link className="button button-primary detail-profile-link" href={recordHref("program-f20").replace("/records/program-f20", "/programs/f20")}>Open F-20 program profile</Link>}
        {focus.dataset === "sourced_historical_demo" && <HistoricalRecordDetail entity={focus} onFocus={onFocus} onPin={onPin} pinnedIds={state.pinnedIds} hrefForRecord={recordHref} />}
        <button className="text-button broaden-button" onClick={onBroaden}>{focus.parentIds.some((id) => entityById.has(id)) ? "← Broaden to related parent" : "Clear current focus"}</button>
      </div>
      <div className="related-section">
        <div className="related-heading"><h3>Connected records</h3><span>{related.length}</span></div>
        {related.length ? related.map(({ entity, reason }) => <div className="related-item" key={entity.id}>
          <div><span className={kindClass(entity.kind)}>{kindLabels[entity.kind]}</span><button className="related-title" onClick={() => onFocus(entity.id)}>{entity.title}</button><p>{reason}</p></div>
          <button className="icon-button add-related" onClick={() => onPin(entity.id)} aria-label={`Pin ${entity.title} to atlas`}>+</button>
        </div>) : <p className="empty-hint">Related entities will appear as you build context.</p>}
      </div>
    </> : <div className="detail-empty"><div className="empty-symbol" aria-hidden="true">◎</div><p>Choose any record, search for a topic, or explore the map. You can pin and compare items without losing your current focus.</p><Link className="text-link" href="/methodology">How this demo works →</Link></div>}
    {comparisons.length > 0 && <section className="comparison-section" aria-labelledby="comparison-title">
      <div className="related-heading"><h3 id="comparison-title">Side-by-side comparison</h3><span>{comparisons.length}</span></div>
      <div className="comparison-grid">{comparisons.map((entity) => <article className="comparison-card" key={entity.id}>
        <span className={kindClass(entity.kind)}>{kindLabels[entity.kind]}</span>
        <h4>{entity.title}</h4>
        <p>{entity.summary}</p>
        <span className="comparison-date">{entity.date ? shortDate(entity.date) : "No date supplied"}</span>
      </article>)}</div>
    </section>}
  </aside>;
}

function SavedAtlases({ atlases, onOpen, onDelete }: { atlases: SavedAtlas[]; onOpen: (atlas: SavedAtlas) => void; onDelete: (id: string) => void }) {
  if (!atlases.length) return <div className="empty-state"><h2>No saved atlases yet</h2><p>Build context from any section, then save it here in this browser.</p><Link className="button button-primary" href="/atlas">Explore the atlas</Link></div>;
  return <div className="saved-grid">{atlases.map((atlas) => {
    const count = (atlas.state.focusId ? 1 : 0) + atlas.state.pinnedIds.length + atlas.state.compareIds.length;
    return <article className="saved-card" key={atlas.id}>
      <span className="local-badge">SAVED IN THIS BROWSER</span><h2>{atlas.name}</h2>
      <p>{count} context {count === 1 ? "item" : "items"} · saved {shortDate(atlas.updatedAt.slice(0, 10))}</p>
      <div className="saved-actions"><button className="button button-primary" onClick={() => onOpen(atlas)}>Open atlas</button><button className="button button-quiet" onClick={() => onDelete(atlas.id)}>Delete</button></div>
    </article>;
  })}</div>;
}

export function Workspace({ initialSection = "overview", initialFocusId, profileProgramId }: { initialSection?: WorkspaceSection; initialFocusId?: string; profileProgramId?: string }) {
  const router = useRouter();
  const [section] = useState(initialSection);
  const [atlas, setAtlas] = useState<AtlasState>(() => ({ focusId: initialFocusId ?? null, pinnedIds: [], compareIds: [] }));
  const [history, setHistory] = useState<AtlasState[]>([]);
  const [savedAtlases, setSavedAtlases] = useState<SavedAtlas[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [sessionDate, setSessionDate] = useState("");
  const [savedName, setSavedName] = useState("");
  const [isNaming, setIsNaming] = useState(false);
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [kindFilter, setKindFilter] = useState<KindFilter>("all");
  const [layout, setLayout] = useState<"map" | "list">("map");
  const [notice, setNotice] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;
    const hydrate = () => {
      const url = new URL(window.location.href);
      const known = new Set(allDemoEntities.map((entity) => entity.id));
      const urlFocus = url.searchParams.get("focus");
      const urlPins = validIds((url.searchParams.get("pins") ?? "").split(",").filter(Boolean));
      const urlCompare = validIds((url.searchParams.get("compare") ?? "").split(",").filter(Boolean));
      const hasUrlContext = Boolean(url.searchParams.has("focus") || urlPins.length || urlCompare.length);
      const requestedFocus = urlFocus || initialFocusId;
      const isKnownFocus = requestedFocus && known.has(requestedFocus) ? requestedFocus : null;
      let stored: AtlasState = EMPTY_ATLAS;
      let loadedAtlases: SavedAtlas[] = [];
      let loadedRecent: string[] = [];
      try {
        const raw = window.localStorage.getItem(ATLAS_STORAGE);
        if (raw) stored = JSON.parse(raw) as AtlasState;
        loadedAtlases = JSON.parse(window.localStorage.getItem(SAVED_STORAGE) ?? "[]") as SavedAtlas[];
        loadedRecent = validIds(JSON.parse(window.localStorage.getItem(RECENT_STORAGE) ?? "[]") as string[]).slice(0, 5);
      } catch {
        stored = EMPTY_ATLAS;
      }
      if (cancelled) return;
      setSavedAtlases(Array.isArray(loadedAtlases) ? loadedAtlases : []);
      setRecentIds(loadedRecent);
      setAtlas(hasUrlContext
        ? { focusId: isKnownFocus, pinnedIds: urlPins, compareIds: urlCompare }
        : { focusId: isKnownFocus || (stored.focusId && known.has(stored.focusId) ? stored.focusId : null), pinnedIds: validIds(stored.pinnedIds ?? []), compareIds: validIds(stored.compareIds ?? []) });
      setSessionDate(new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(new Date()));
      setHydrated(true);
    };
    const frame = window.requestAnimationFrame(hydrate);
    return () => { cancelled = true; window.cancelAnimationFrame(frame); };
  }, [initialFocusId]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(ATLAS_STORAGE, JSON.stringify(atlas));
      const url = new URL(window.location.href);
      for (const key of ["focus", "pins", "compare"]) url.searchParams.delete(key);
      if (atlas.focusId) url.searchParams.set("focus", atlas.focusId);
      if (atlas.pinnedIds.length) url.searchParams.set("pins", atlas.pinnedIds.join(","));
      if (atlas.compareIds.length) url.searchParams.set("compare", atlas.compareIds.join(","));
      window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    } catch {
      // Atlas state remains available in memory when storage is disabled.
    }
  }, [atlas, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try { window.localStorage.setItem(SAVED_STORAGE, JSON.stringify(savedAtlases)); } catch { /* Saved atlases require browser storage. */ }
  }, [savedAtlases, hydrated]);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(""), 3500);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping = target?.matches("input, textarea, select, [contenteditable='true']");
      if ((event.key === "/" && !isTyping) || ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k")) {
        event.preventDefault();
        setSearchOpen(true);
        window.setTimeout(() => searchRef.current?.focus(), 0);
      }
      if (event.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const contextIds = useMemo(() => [...new Set([atlas.focusId, ...atlas.pinnedIds, ...atlas.compareIds].filter((id): id is string => Boolean(id)))], [atlas]);
  const connected = useMemo(() => connectedEntities(contextIds), [contextIds]);
  const sectionItems = useMemo(() => sectionEntities(section), [section]);
  const records = useMemo(() => {
    const contextual = contextIds.length
      ? sectionItems.filter((item) => contextIds.includes(item.id) || connected.has(item.id))
      : sectionItems;
    const filtered = kindFilter === "all" ? contextual : contextual.filter((entity) => entity.kind === kindFilter);
    return filtered;
  }, [connected, contextIds, kindFilter, sectionItems]);
  const searchResults = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return [];
    return allDemoEntities.filter((entity) => `${entity.title} ${entity.aliases?.join(" ") ?? ""} ${entity.kind} ${entity.recordType ?? ""} ${entity.recordStatus ?? ""} ${entity.summary} ${entity.location ?? ""}`.toLowerCase().includes(query)).slice(0, 30);
  }, [search]);
  const searchGroups = useMemo(() => {
    const groups = new Map<EntityKind, DemoEntity[]>();
    for (const entity of searchResults) groups.set(entity.kind, [...(groups.get(entity.kind) ?? []), entity]);
    return [...groups.entries()];
  }, [searchResults]);
  const focusedEntity = atlas.focusId ? entityById.get(atlas.focusId) : undefined;
  const sectionInfo = pageCopy[section];
  const visibleMapIds = records.filter((entity) => entity.kind === "event").map((entity) => entity.id);
  const filteredKindOptions = [...new Set(sectionItems.map((item) => item.kind))];

  function commitAtlas(next: AtlasState) {
    setHistory((current) => [...current.slice(-19), atlas]);
    setAtlas({ focusId: next.focusId, pinnedIds: [...new Set(next.pinnedIds)], compareIds: [...new Set(next.compareIds)] });
  }

  function remember(id: string) {
    setRecentIds((current) => {
      const next = [id, ...current.filter((item) => item !== id)].slice(0, 5);
      try { window.localStorage.setItem(RECENT_STORAGE, JSON.stringify(next)); } catch { /* Recent items are optional. */ }
      return next;
    });
  }

  function focusEntity(id: string) {
    if (!entityById.has(id)) return;
    commitAtlas({ ...atlas, focusId: id });
    remember(id);
    setSearchOpen(false);
    setSearch("");
  }

  function toggleId(collection: "pinnedIds" | "compareIds", id: string) {
    if (!entityById.has(id)) return;
    const values = atlas[collection];
    const nextValues = values.includes(id) ? values.filter((value) => value !== id) : [...values, id];
    commitAtlas({ ...atlas, [collection]: nextValues });
  }

  function removeId(collection: "pinnedIds" | "compareIds", id: string) {
    commitAtlas({ ...atlas, [collection]: atlas[collection].filter((value) => value !== id) });
  }

  function broadenContext() {
    if (!focusedEntity) return;
    const parentId = focusedEntity.parentIds[0];
    commitAtlas({ ...atlas, focusId: parentId ?? null });
    if (parentId) remember(parentId);
  }

  function navHref(href: string, context: AtlasState = atlas) {
    const params = new URLSearchParams();
    if (context.focusId) params.set("focus", context.focusId);
    if (context.pinnedIds.length) params.set("pins", context.pinnedIds.join(","));
    if (context.compareIds.length) params.set("compare", context.compareIds.join(","));
    const query = params.toString();
    return query ? `${href}?${query}` : href;
  }

  function recordHref(id: string, context: AtlasState = atlas) {
    return navHref(`/records/${encodeURIComponent(id)}`, { ...context, focusId: id });
  }

  function openF20Profile() {
    const next = { ...atlas, focusId: "program-f20" };
    commitAtlas(next);
    router.push(navHref("/programs/f20", next));
    remember("program-f20");
  }

  function selectSearchResult(id: string) {
    if (id === "program-f20") openF20Profile();
    else focusEntity(id);
  }

  function saveAtlas() {
    const name = savedName.trim();
    if (!name) { setNotice("Give this atlas a name before saving."); return; }
    const entry: SavedAtlas = { id: `atlas-${Date.now()}`, name, updatedAt: new Date().toISOString(), state: atlas };
    setSavedAtlases((current) => [entry, ...current]);
    setSavedName("");
    setIsNaming(false);
    setNotice("Atlas saved in this browser.");
  }

  async function copyAtlasLink() {
    const link = window.location.href;
    try {
      await navigator.clipboard.writeText(link);
      setNotice("Atlas link copied.");
    } catch {
      setNotice("Copying is unavailable here. The current atlas is still saved in this browser.");
    }
  }

  function openSavedAtlas(saved: SavedAtlas) {
    commitAtlas(saved.state);
    router.push(navHref("/atlas", saved.state));
    setNotice(`Opened “${saved.name}”.`);
  }

  const mainSurface = section === "methodology" ? <Methodology />
    : section === "saved" ? <SavedAtlases atlases={savedAtlases} onOpen={openSavedAtlas} onDelete={(id) => setSavedAtlases((items) => items.filter((item) => item.id !== id))} />
      : profileProgramId === "program-f20" ? <F20ProgramProfile atlas={atlas} onFocus={focusEntity} onPin={(id) => toggleId("pinnedIds", id)} onCompare={(id) => toggleId("compareIds", id)} recordHref={(id) => recordHref(id)} openF20Profile={openF20Profile} />
      : <>
        {section === "overview" && <div className="overview-callout"><span className="callout-mark" aria-hidden="true">AO</span><div><strong>Start anywhere. Keep what you find.</strong><p>Your atlas gathers chosen context as you explore. Use the map, browse records, or search directly.</p></div><Link href={navHref("/atlas")} className="button button-primary">Open atlas</Link></div>}
        <section className="explorer panel" aria-label="Atlas explorer">
          <div className="explorer-toolbar">
            <div className="result-summary"><strong>{records.length}</strong> {records.length === 1 ? "record" : "records"}<span>{contextIds.length ? " connected to your current atlas" : " in the demo catalog"}</span></div>
            <div className="toolbar-controls">
              <label className="filter-control"><span>Type</span><select value={kindFilter} onChange={(event) => setKindFilter(event.target.value as KindFilter)} aria-label="Filter records by type"><option value="all">All types</option>{filteredKindOptions.map((kind) => <option key={kind} value={kind}>{kindLabels[kind]}</option>)}</select></label>
              <div className="view-switch" role="group" aria-label="Choose map or list view">
                <button className={layout === "map" ? "view-active" : ""} onClick={() => setLayout("map")} aria-pressed={layout === "map"}>Map</button>
                <button className={layout === "list" ? "view-active" : ""} onClick={() => setLayout("list")} aria-pressed={layout === "list"}>List</button>
              </div>
            </div>
          </div>
          {section === "overview" && <div className="explorer-caption"><span>GLOBAL VIEW</span><span>Choose a record to set focus, pin context, or compare.</span></div>}
          <div className="active-filter-row">
            {kindFilter !== "all" && <button className="filter-chip" onClick={() => setKindFilter("all")}>{kindLabels[kindFilter]} <span aria-hidden="true">×</span></button>}
            {contextIds.length > 0 && <span className="context-filter-hint">Atlas context is active above · remove context there to broaden discovery</span>}
          </div>
          <div className={`explorer-body ${layout === "list" ? "explorer-list-mode" : ""}`}>
          {layout === "map" && <div className="map-frame"><AtlasMap visibleEventIds={visibleMapIds} selectedId={focusedEntity?.kind === "event" ? focusedEntity.id : null} onSelect={focusEntity} /><div className="map-status"><span className="status-dot" /> Public examples · approximate mapped geography</div></div>}
            <div className="record-list" aria-label="Matching records">
              {records.length ? records.map((entity) => <EntityCard key={entity.id} entity={entity} reason={contextIds.length ? connected.get(entity.id) : undefined} focused={atlas.focusId === entity.id} pinned={atlas.pinnedIds.includes(entity.id)} compared={atlas.compareIds.includes(entity.id)} onFocus={() => focusEntity(entity.id)} onPin={() => toggleId("pinnedIds", entity.id)} onCompare={() => toggleId("compareIds", entity.id)} />)
                : <div className="empty-state"><h2>No records match this view</h2><p>Remove a filter or broaden the atlas context to see more examples.</p><button className="button button-quiet" onClick={() => { setKindFilter("all"); commitAtlas(EMPTY_ATLAS); }}>Clear filters and context</button></div>}
            </div>
          </div>
          {section === "overview" && recentIds.length > 0 && <div className="recent-strip"><span>Recently viewed</span>{recentIds.map((id) => { const item = entityById.get(id); return item ? <button key={id} onClick={() => focusEntity(id)}>{item.title}</button> : null; })}</div>}
        </section>
      </>;

  return <main className="app-shell">
    <header className="app-header">
      <Link className="brand" href={navHref("/")} aria-label="Arma Orbis overview"><span className="brand-mark">AO</span><span><strong>ARMA ORBIS</strong><small>PUBLIC INTELLIGENCE ATLAS</small></span></Link>
      <div className="global-search-wrap">
        <label className="global-search"><span aria-hidden="true">⌕</span><input ref={searchRef} value={search} onFocus={() => setSearchOpen(true)} onChange={(event) => { setSearch(event.target.value); setSearchOpen(true); }} placeholder="Search countries, sectors, companies, programs…" aria-label="Search all demo records" aria-controls="search-results" /><kbd>/</kbd></label>
        {searchOpen && search.trim() && <div className="search-results" id="search-results" role="listbox" aria-label="Search results">
          <div className="search-results-heading">{searchResults.length} {searchResults.length === 1 ? "match" : "matches"} · demo catalog</div>
          {searchGroups.length ? searchGroups.map(([kind, entities]) => <div className="search-group" role="group" aria-label={kindLabels[kind]} key={kind}>
            <div className="search-group-heading">{kindLabels[kind]}</div>
            {entities.map((entity) => <div className="search-result" key={entity.id} role="option" aria-selected={atlas.focusId === entity.id}>
              <button className="search-result-main" onClick={() => selectSearchResult(entity.id)}><strong>{entity.title}</strong><small>{entity.summary}</small>{entity.recordType && <small className="search-record-type">{entity.synthetic ? "Synthetic fixture" : "Sourced historical demo"} · {entity.recordType.replaceAll("_", " ")}</small>}</button>
              <button className="icon-button" onClick={() => toggleId("pinnedIds", entity.id)} aria-label={`Pin ${entity.title} to atlas`}>{atlas.pinnedIds.includes(entity.id) ? "✓" : "+"}</button>
            </div>)}
          </div>) : <p className="search-empty">No match. Try a country, technology, company, program, or event.</p>}
          <div className="search-footer"><span>Press Esc to close</span><button onClick={() => { setSearch(""); setSearchOpen(false); }}>Clear search</button></div>
        </div>}
      </div>
      <div className="header-status"><span className="status-dot" /> HISTORICAL + SYNTHETIC DEMO <span className="status-divider" /> <span>No live feed</span></div>
    </header>
    <div className="mobile-nav" aria-label="Primary navigation">{navItems.map((item) => <Link key={item.section} href={navHref(item.href)} className={section === item.section ? "nav-link-active" : ""} aria-current={section === item.section ? "page" : undefined}>{item.label}</Link>)}</div>
    <div className="app-layout">
      <nav className="side-nav" aria-label="Primary navigation">
        <div className="nav-heading">WORKSPACE</div>
        {navItems.map((item) => <Link key={item.section} href={navHref(item.href)} className={`side-nav-link ${section === item.section ? "side-nav-active" : ""}`} aria-current={section === item.section ? "page" : undefined}>{item.label}</Link>)}
        <div className="nav-footer"><strong>DEMO WORKSPACE</strong><span>Historical sources + synthetic fixtures</span><span>Static prototype · v0.1</span></div>
      </nav>
      <div className="page-columns">
        <section className="primary-column">
          <div className="page-heading"><div><p className="eyebrow">{profileProgramId ? "SOURCED HISTORICAL DEMO · PROGRAM PROFILE" : sectionInfo.eyebrow}</p><h1>{profileProgramId ? "Northrop F-20 Tigershark" : sectionInfo.title}</h1><p className="page-description">{profileProgramId ? "A traceable historical record of development, policy, flight testing, and procurement outcomes." : sectionInfo.description}</p></div><div className="session-date"><span>VIEW DATE · UTC</span><strong>{sessionDate || "—"}</strong></div></div>
          {mainSurface}
        </section>
        <div className="right-column">
          <AtlasContext state={atlas} onFocus={focusEntity} onRemove={removeId} onClear={() => commitAtlas(EMPTY_ATLAS)} onUndo={() => { const previous = history.at(-1); if (previous) { setAtlas(previous); setHistory((items) => items.slice(0, -1)); } }} canUndo={history.length > 0} onSave={() => setIsNaming(true)} copyLink={copyAtlasLink} />
          {isNaming && <div className="save-atlas-form panel"><label htmlFor="atlas-name">Name this atlas</label><input id="atlas-name" value={savedName} onChange={(event) => setSavedName(event.target.value)} placeholder="e.g. Autonomy and industry" maxLength={60} onKeyDown={(event) => { if (event.key === "Enter") saveAtlas(); if (event.key === "Escape") setIsNaming(false); }} /><div><button className="button button-primary" onClick={saveAtlas}>Save atlas</button><button className="button button-quiet" onClick={() => setIsNaming(false)}>Cancel</button></div></div>}
          <DetailPanel focus={focusedEntity} contextIds={contextIds} state={atlas} onFocus={focusEntity} onPin={(id) => toggleId("pinnedIds", id)} onCompare={(id) => toggleId("compareIds", id)} onBroaden={broadenContext} recordHref={(id) => recordHref(id)} />
        </div>
      </div>
    </div>
    {notice && <div className="toast" role="status">{notice}</div>}
    <div className="sr-only" aria-live="polite">{hydrated ? `${records.length} records in the current view.` : "Loading atlas context."}</div>
  </main>;
}

function Methodology() {
  return <div className="methodology-grid">
    <article className="panel method-card"><p className="eyebrow">DATASETS</p><h2>Historical sources and synthetic fixtures are distinct</h2><p>The F-20 Tigershark profile is a sourced historical demo. Other interface fixtures are explicitly synthetic. Neither category is a live intelligence feed, and synthetic fixtures do not assert real-world facts.</p></article>
    <article className="panel method-card"><p className="eyebrow">ATLAS CONTEXT</p><h2>Relationships are explicit</h2><p>Historical record links retain their documented roles, association scope, and evidence citations. Venue and equipment context are separated from direct participation. The prototype does not infer interests from passive browsing or claim to use machine learning.</p></article>
    <article className="panel method-card"><p className="eyebrow">SOURCE HANDLING</p><h2>Dates keep their documented precision</h2><p>Event and procurement dates remain at year, month, or day precision as stated in the seed. Unknown clock times remain unknown. Source publication dates are shown separately from event dates. A cited source supports a claim but does not by itself make every claim verified.</p></article>
    <article className="panel method-card"><p className="eyebrow">GEOGRAPHY & SAFETY</p><h2>Map pins are approximate historical places</h2><p>F-20 pins use coarse site or waypoint coordinates from the historical seed and are labeled approximate. Do not publish precise live operational locations, routes, movements, or predicted destinations for military assets.</p></article>
  </div>;
}
