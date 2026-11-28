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
import { categoriesForEntity, categoryOptionsForSection } from "@/lib/catalog-taxonomy";
import { F20EntityProfile, F20ProgramProfile, HistoricalRecordDetail } from "@/components/f20-views";
import { xtechKineticReachDisclosureLimit, xtechKineticReachSources } from "@/lib/xtech-kinetic-data";

type AtlasState = { focusId: string | null; pinnedIds: string[]; compareIds: string[] };
type SavedAtlas = { id: string; name: string; updatedAt: string; state: AtlasState };
type KindFilter = EntityKind | "all";

const EMPTY_ATLAS: AtlasState = { focusId: null, pinnedIds: [], compareIds: [] };
const ATLAS_STORAGE = "arma-orbis-atlas-v1";
const SAVED_STORAGE = "arma-orbis-saved-atlases-v1";
const RECENT_STORAGE = "arma-orbis-recent-v1";
const WATCH_STORAGE = "arma-orbis-watch-v1";

const pageCopy: Record<WorkspaceSection, { eyebrow: string; title: string; description: string }> = {
  overview: {
    eyebrow: "PUBLIC INFORMATION WORKSPACE",
    title: "Explore",
    description: "Explore transparent synthetic fixtures and sourced historical records across programs, organizations, and industry.",
  },
  explore: {
    eyebrow: "OPEN ATLAS",
    title: "Explore",
    description: "Move between the map, records, and relationships while keeping your atlas context intact.",
  },
  programs: {
    eyebrow: "PROGRAMS & OPPORTUNITIES",
    title: "Programs & pathways",
    description: "Browse programs and opportunities, then connect them to organizations, sectors, and sourced records.",
  },
  companies: {
    eyebrow: "INDUSTRY DIRECTORY",
    title: "Companies",
    description: "Explore companies through documented historical roles and clearly labeled synthetic examples.",
  },
  government: {
    eyebrow: "UNITED STATES · ORGANIZATIONS",
    title: "U.S. Government",
    description: "Federal branches, departments, services, agencies, and research laboratories.",
  },
  contracts: {
    eyebrow: "AWARDS & CONTRACTS",
    title: "Procurement records",
    description: "Compare proposals, competitions, agreements, notifications, and awards with their documented context.",
  },
  briefings: {
    eyebrow: "SYNTHETIC RECORDS",
    title: "Briefings",
    description: "Sourced historical demo records and invented interface fixtures are labeled separately.",
  },
  saved: {
    eyebrow: "YOUR WORKSPACE",
    title: "Saved atlases.",
    description: "Saved atlases live in this browser only. They are not uploaded or shared.",
  },
  watchlist: {
    eyebrow: "WATCHING",
    title: "Watching",
    description: "Items you chose to keep track of in this browser.",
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
  if (section === "government") return allDemoEntities.filter((entity) => entity.jurisdiction === "US" && ["organization", "branch"].includes(entity.kind));
  if (section === "programs") return allDemoEntities.filter((entity) => ["program", "initiative", "opportunity", "submission"].includes(entity.kind));
  if (section === "contracts") return allDemoEntities.filter((entity) => ["contract", "opportunity", "award"].includes(entity.kind));
  if (section === "briefings") return allDemoEntities.filter((entity) => entity.kind === "event");
  if (section === "watchlist") return [];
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
  return <section className="panel atlas-context" aria-labelledby="atlas-context-title">
    <div className="panel-heading">
      <div><h2 id="atlas-context-title">Atlas</h2></div>
      <span className="local-badge">LOCAL</span>
    </div>
    {focus && <div className="atlas-focus-row"><span>Focus</span><ContextChip entity={focus} active onOpen={() => onFocus(focus.id)} /></div>}
    <div className="atlas-bucket">
      <div className="bucket-label">Pinned <span>{pinned.length}</span></div>
      {pinned.length ? <div className="chip-list">{pinned.map((entity) => <ContextChip key={entity.id} entity={entity} onOpen={() => onFocus(entity.id)} onRemove={() => onRemove("pinnedIds", entity.id)} />)}</div> : <p className="empty-hint">Nothing pinned.</p>}
    </div>
    <div className="context-actions">
      <button className="button button-quiet" onClick={onUndo} disabled={!canUndo}>Undo</button>
      <button className="button button-quiet" onClick={onClear} disabled={!focus && !pinned.length}>Clear</button>
      <button className="button button-quiet" onClick={copyLink}>Copy link</button>
    </div>
    <button className="text-button save-current" onClick={onSave}>Save atlas in this browser</button>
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
  focused,
  pinned,
  watched,
  href,
  onPin,
  onWatch,
}: {
  entity: DemoEntity;
  focused: boolean;
  pinned: boolean;
  watched: boolean;
  href: string;
  onPin: () => void;
  onWatch: () => void;
}) {
  const category = categoriesForEntity(entity)[0];
  return <article className={`record-card ${focused ? "record-card-active" : ""}`}>
    <div className="record-card-main">
      <div className="record-meta"><span className={kindClass(entity.kind)}>{kindLabels[entity.kind]}</span>{entity.organizationType && <span className="organization-type-label">{entity.organizationType}</span>}{category && <span className="taxonomy-label">{category.label}</span>}{entity.dataset === "public_reference" && <span className="public-ref-label">Public reference</span>}{entity.recordStatus && <span className="record-type-label">{entity.recordStatus}</span>}{entity.recordType && <span className="record-type-label">{entity.recordType.replaceAll("_", " ")}</span>}{entity.amount && <span className="record-type-label">{entity.amount}</span>}</div>
      <Link className="record-title-button" href={href}>{entity.title}</Link>
      {(entity.date || entity.location) && <div className="record-footer">{entity.date && <time>{entityDate(entity)}</time>}{entity.date && entity.location && <span>·</span>}{entity.location && <span>{entity.location}{entity.dataset === "sourced_historical_demo" ? ` · approximate ${entity.geographicPrecision ?? "location"} pin` : ""}</span>}</div>}
    </div>
    <div className="record-actions">
      <button className={`button button-small ${pinned ? "button-selected" : ""}`} onClick={onPin} aria-pressed={pinned}>{pinned ? "Pinned" : "Pin"}</button>
      <button className={`button button-small ${watched ? "button-selected" : ""}`} onClick={onWatch} aria-pressed={watched}>{watched ? "Watching" : "Watch"}</button>
    </div>
  </article>;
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

function Watchlist({ ids, hrefForRecord, onUnwatch }: { ids: string[]; hrefForRecord: (id: string) => string; onUnwatch: (id: string) => void }) {
  const items = validIds(ids).map((id) => entityById.get(id)).filter((entity): entity is DemoEntity => Boolean(entity));
  if (!items.length) return <div className="empty-state"><h2>Nothing watched yet</h2><p>Use Watch on any company, program, event, or record to keep it here. Passive views are not added.</p><Link className="button button-primary" href="/atlas">Explore records</Link></div>;
  return <section className="watch-list panel" aria-label="Watched entities">{items.map((entity) => <article className="watch-row" key={entity.id}><div><span className={kindClass(entity.kind)}>{kindLabels[entity.kind]}</span><Link href={hrefForRecord(entity.id)}>{entity.title}</Link></div><button className="button button-small" onClick={() => onUnwatch(entity.id)}>Unwatch</button></article>)}</section>;
}

function CompetitionParticipation({ entity, hrefForRecord }: { entity: DemoEntity; hrefForRecord: (id: string) => string }) {
  const isKineticReach = entity.id === "xtech-kinetic-reach-2026";
  const submissions = allDemoEntities.filter((item) => item.kind === "submission" && item.parentIds.includes(entity.id));
  const companySubmissions = allDemoEntities.filter((item) => item.kind === "submission" && item.parentIds.includes(entity.id));
  const awards = allDemoEntities.filter((item) => item.kind === "award" && item.parentIds.includes(entity.id));

  if (isKineticReach) {
    return <section className="org-tree-section competition-detail">
      <div className="competition-section-heading"><div><h3>Published finalist roster</h3><p>15 named finalists · 5 competition cash-prize winners · submission-level records are linked below.</p></div></div>
      <p className="data-coverage-note">{xtechKineticReachDisclosureLimit}</p>
      <div className="competition-roster" role="list">
        {submissions.map((submission) => {
          const companyId = submission.parentIds.find((id) => id !== entity.id);
          const company = companyId ? entityById.get(companyId) : undefined;
          const award = awards.find((item) => companyId && item.parentIds.includes(companyId));
          return <article className="competition-participant-row" role="listitem" key={submission.id}>
            <div><span className="record-type-label">{submission.recordStatus}</span><Link className="competition-company-link" href={company ? hrefForRecord(company.id) : "#"}>{company?.title ?? "Company record"}</Link><Link className="competition-submission-link" href={hrefForRecord(submission.id)}>{submission.title}</Link></div>
            {award && <Link className="competition-prize-link" href={hrefForRecord(award.id)}>{award.amount} prize record</Link>}
          </article>;
        })}
      </div>
      <div className="competition-follow-on">
        <h3>Separate follow-on opportunity</h3>
        {allDemoEntities.filter((item) => item.kind === "opportunity" && item.parentIds.includes(entity.id)).map((item) => <Link key={item.id} href={hrefForRecord(item.id)}>{item.title} · closes {item.date} · not an award</Link>)}
      </div>
      <div className="org-link-group"><span>Sources</span>{xtechKineticReachSources.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.label} ↗</a>)}</div>
    </section>;
  }

  if (entity.kind !== "company" || !companySubmissions.length) return null;
  return <section className="org-tree-section competition-detail">
    <h3>Competition participation</h3>
    {companySubmissions.map((submission) => {
      const competitionId = submission.parentIds.find((id) => id !== entity.id);
      const competition = competitionId ? entityById.get(competitionId) : undefined;
      const award = allDemoEntities.find((item) => item.kind === "award" && item.parentIds.includes(entity.id) && item.parentIds.includes(submission.id));
      return <article className="participation-card" key={submission.id}>
        <div><span className="record-type-label">{submission.recordStatus}</span><Link href={hrefForRecord(submission.id)}>{submission.title}</Link></div>
        {competition && <Link className="participation-parent-link" href={hrefForRecord(competition.id)}>{competition.title}</Link>}
        {award && <Link className="participation-parent-link" href={hrefForRecord(award.id)}>{award.amount} competition prize · view award record</Link>}
        {submission.sourceUrl && <a className="participation-parent-link" href={submission.sourceUrl} target="_blank" rel="noreferrer">Source: {submission.sourceLabel ?? "Army xTech"} ↗</a>}
      </article>;
    })}
  </section>;
}

export function Workspace({ initialSection = "overview", initialFocusId, profileProgramId, profileEntityId }: { initialSection?: WorkspaceSection; initialFocusId?: string; profileProgramId?: string; profileEntityId?: string }) {
  const router = useRouter();
  const [section] = useState(initialSection);
  const [atlas, setAtlas] = useState<AtlasState>(() => ({ focusId: initialFocusId ?? null, pinnedIds: [], compareIds: [] }));
  const [history, setHistory] = useState<AtlasState[]>([]);
  const [savedAtlases, setSavedAtlases] = useState<SavedAtlas[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [watchIds, setWatchIds] = useState<string[]>([]);
  const [filterIds, setFilterIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [savedName, setSavedName] = useState("");
  const [isNaming, setIsNaming] = useState(false);
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [kindFilter, setKindFilter] = useState<KindFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [layout, setLayout] = useState<"map" | "list">(initialSection === "overview" || initialSection === "explore" || initialSection === "briefings" ? "map" : "list");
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
      const urlFilters = validIds((url.searchParams.get("filters") ?? "").split(",").filter(Boolean));
      const urlCategory = url.searchParams.get("category") ?? "";
      const hasUrlContext = Boolean(url.searchParams.has("focus") || urlPins.length || urlCompare.length);
      const requestedFocus = urlFocus || initialFocusId;
      const isKnownFocus = requestedFocus && known.has(requestedFocus) ? requestedFocus : null;
      let stored: AtlasState = EMPTY_ATLAS;
      let loadedAtlases: SavedAtlas[] = [];
      let loadedRecent: string[] = [];
      let loadedWatch: string[] = [];
      try {
        const raw = window.localStorage.getItem(ATLAS_STORAGE);
        if (raw) stored = JSON.parse(raw) as AtlasState;
        loadedAtlases = JSON.parse(window.localStorage.getItem(SAVED_STORAGE) ?? "[]") as SavedAtlas[];
        loadedRecent = validIds(JSON.parse(window.localStorage.getItem(RECENT_STORAGE) ?? "[]") as string[]).slice(0, 5);
        loadedWatch = validIds(JSON.parse(window.localStorage.getItem(WATCH_STORAGE) ?? "[]") as string[]);
      } catch {
        stored = EMPTY_ATLAS;
      }
      if (cancelled) return;
      setSavedAtlases(Array.isArray(loadedAtlases) ? loadedAtlases : []);
      setRecentIds(loadedRecent);
      setWatchIds(loadedWatch);
      setFilterIds(urlFilters);
      setCategoryFilter(urlCategory);
      setAtlas(hasUrlContext
        ? { focusId: isKnownFocus, pinnedIds: urlPins, compareIds: urlCompare }
        : { focusId: isKnownFocus || (stored.focusId && known.has(stored.focusId) ? stored.focusId : null), pinnedIds: validIds(stored.pinnedIds ?? []), compareIds: validIds(stored.compareIds ?? []) });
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
      for (const key of ["focus", "pins", "compare", "category"]) url.searchParams.delete(key);
      if (atlas.focusId) url.searchParams.set("focus", atlas.focusId);
      if (atlas.pinnedIds.length) url.searchParams.set("pins", atlas.pinnedIds.join(","));
      if (atlas.compareIds.length) url.searchParams.set("compare", atlas.compareIds.join(","));
      if (filterIds.length) url.searchParams.set("filters", filterIds.join(","));
      if (categoryFilter) url.searchParams.set("category", categoryFilter);
      window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    } catch {
      // Atlas state remains available in memory when storage is disabled.
    }
  }, [atlas, categoryFilter, filterIds, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try { window.localStorage.setItem(WATCH_STORAGE, JSON.stringify(watchIds)); } catch { /* Watching is optional when storage is disabled. */ }
  }, [watchIds, hydrated]);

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

  const sectionItems = useMemo(() => sectionEntities(section), [section]);
  const records = useMemo(() => {
    const watched = section === "watchlist" ? sectionItems.filter((item) => watchIds.includes(item.id)) : sectionItems;
    const filterRelated = new Set(filterIds.flatMap((id) => [id, ...connectedEntities([id]).keys()]));
    const contextual = filterIds.length ? watched.filter((item) => filterRelated.has(item.id)) : watched;
    const typed = kindFilter === "all" ? contextual : contextual.filter((entity) => entity.kind === kindFilter);
    return categoryFilter ? typed.filter((entity) => entity.categoryIds?.includes(categoryFilter)) : typed;
  }, [categoryFilter, filterIds, kindFilter, section, sectionItems, watchIds]);
  const searchResults = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return [];
    return allDemoEntities.filter((entity) => `${entity.title} ${entity.aliases?.join(" ") ?? ""} ${entity.kind} ${entity.organizationType ?? ""} ${entity.jurisdiction ?? ""} ${entity.recordType ?? ""} ${entity.recordStatus ?? ""} ${entity.summary} ${entity.location ?? ""} ${categoriesForEntity(entity).map((category) => category.label).join(" ")}`.toLowerCase().includes(query)).slice(0, 30);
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
  const categoryOptions = categoryOptionsForSection(section, sectionItems);
  const canShowMap = sectionItems.some((entity) => entity.kind === "event" && entity.coordinates);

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


  function navHref(href: string, context: AtlasState = atlas) {
    const params = new URLSearchParams();
    if (context.focusId) params.set("focus", context.focusId);
    if (context.pinnedIds.length) params.set("pins", context.pinnedIds.join(","));
    if (context.compareIds.length) params.set("compare", context.compareIds.join(","));
    if (filterIds.length) params.set("filters", filterIds.join(","));
    const categoryPrefix = href.startsWith("/government") ? "gov-" : href.startsWith("/companies") ? "company-" : href.startsWith("/contracts") ? "record-" : href.startsWith("/programs") && href !== "/programs/f20" ? "pathway-" : "";
    if (categoryFilter && categoryPrefix && categoryFilter.startsWith(categoryPrefix)) params.set("category", categoryFilter);
    const query = params.toString();
    return query ? `${href}?${query}` : href;
  }

  function recordHref(id: string, context: AtlasState = atlas) {
    return navHref(`/records/${encodeURIComponent(id)}`, { ...context, focusId: id });
  }

  function profileHref(id: string) {
    return id === "program-f20" ? navHref("/programs/f20") : recordHref(id);
  }

  function openEntityProfile(id: string) {
    focusEntity(id);
    router.push(profileHref(id));
  }

  function openF20Profile() {
    const next = { ...atlas, focusId: "program-f20" };
    commitAtlas(next);
    router.push(navHref("/programs/f20", next));
    remember("program-f20");
  }

  function selectSearchResult(id: string) {
    if (id === "program-f20") openF20Profile();
    else {
      focusEntity(id);
      router.push(recordHref(id));
    }
  }

  function toggleWatch(id: string) {
    setWatchIds((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  }

  function applyEntityFilter(id: string) {
    const nextFilters = filterIds.includes(id) ? filterIds : [...filterIds, id];
    setFilterIds(nextFilters);
    const target = new URL(navHref("/atlas"), window.location.origin);
    target.searchParams.set("filters", nextFilters.join(","));
    target.searchParams.delete("category");
    setCategoryFilter("");
    router.push(`${target.pathname}${target.search}`);
    setNotice(`Explore filtered by ${entityById.get(id)?.title ?? "this entity"}.`);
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
      : section === "watchlist" ? <Watchlist ids={watchIds} hrefForRecord={profileHref} onUnwatch={toggleWatch} />
    : profileProgramId === "program-f20" ? <F20ProgramProfile atlas={atlas} onFocus={openEntityProfile} onPin={(id) => toggleId("pinnedIds", id)} onCompare={(id) => toggleId("compareIds", id)} recordHref={(id) => recordHref(id)} openF20Profile={openF20Profile} />
      : profileEntityId && entityById.has(profileEntityId) ? (() => {
        const profile = entityById.get(profileEntityId)!;
        return profile.dataset === "sourced_historical_demo" && !["event", "opportunity", "contract"].includes(profile.kind)
          ? <F20EntityProfile entity={profile} pinnedIds={atlas.pinnedIds} watched={watchIds.includes(profile.id)} onPin={(id) => toggleId("pinnedIds", id)} onWatch={toggleWatch} onUseFilter={applyEntityFilter} onFocus={openEntityProfile} hrefForRecord={profileHref} />
          : <section className="panel standalone-record">
            <div className="record-meta"><span className={kindClass(profile.kind)}>{kindLabels[profile.kind]}</span>{profile.organizationType && <span className="organization-type-label">{profile.organizationType}</span>}{categoriesForEntity(profile).map((category) => <span className="taxonomy-label" key={category.id}>{category.label}</span>)}<span className={profile.synthetic ? "synthetic-label" : profile.dataset === "public_reference" ? "public-ref-label" : "historical-badge"}>{profile.synthetic ? "Synthetic fixture" : profile.dataset === "public_reference" ? "Public reference" : "Sourced historical demo"}</span></div>
            <h2>{profile.title}</h2><p>{profile.summary}</p>
            {profile.dataset === "public_reference" && profile.sourceUrl && <a className="public-source-link" href={profile.sourceUrl} target="_blank" rel="noreferrer">{profile.sourceLabel ?? "Official source"} ↗</a>}
            {profile.externalUrl && <a className="public-source-link" href={profile.externalUrl} target="_blank" rel="noreferrer">Company website ↗</a>}
            {profile.amount && <p className="record-amount">Amount listed: <strong>{profile.amount}</strong></p>}
            {profile.recordStatus && <p className="record-status-copy">Status: {profile.recordStatus}</p>}
            <div className="entity-profile-actions"><button className="button button-small" onClick={() => toggleId("pinnedIds", profile.id)}>{atlas.pinnedIds.includes(profile.id) ? "Pinned" : "Pin"}</button><button className="button button-small" onClick={() => toggleWatch(profile.id)}>{watchIds.includes(profile.id) ? "Watching" : "Watch"}</button><button className="button button-primary" onClick={() => applyEntityFilter(profile.id)}>Use as filter in Explore</button></div>
            {profile.jurisdiction === "US" && <section className="org-tree-section"><h3>Organization links</h3>{profile.parentIds.length > 0 && <div className="org-link-group"><span>Parent / program</span>{profile.parentIds.map((id) => entityById.get(id)).filter((item): item is DemoEntity => Boolean(item)).map((item) => <Link key={item.id} href={profileHref(item.id)}>{item.title}</Link>)}</div>}{allDemoEntities.filter((item) => item.parentIds.includes(profile.id) && ["organization", "branch"].includes(item.kind)).length > 0 && <div className="org-link-group"><span>Components and related offices</span>{allDemoEntities.filter((item) => item.parentIds.includes(profile.id) && ["organization", "branch"].includes(item.kind)).map((item) => <Link key={item.id} href={profileHref(item.id)}>{item.title}</Link>)}</div>}</section>}
            <CompetitionParticipation entity={profile} hrefForRecord={profileHref} />
            {profile.dataset === "sourced_historical_demo" && <HistoricalRecordDetail entity={profile} onFocus={openEntityProfile} onPin={(id) => toggleId("pinnedIds", id)} pinnedIds={atlas.pinnedIds} hrefForRecord={recordHref} />}
          </section>;
      })()
      : <>
        <section className="explorer panel" aria-label="Atlas explorer">
          <div className="explorer-toolbar">
              <div className="result-summary"><strong>{records.length}</strong> {records.length === 1 ? "record" : "records"}<span> · demo catalog</span></div>
            <div className="toolbar-controls">
              <label className="filter-control"><span>Type</span><select value={kindFilter} onChange={(event) => setKindFilter(event.target.value as KindFilter)} aria-label="Filter records by type"><option value="all">All types</option>{filteredKindOptions.map((kind) => <option key={kind} value={kind}>{kindLabels[kind]}</option>)}</select></label>
              {categoryOptions.length > 0 && <label className="filter-control"><span>Category</span><select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} aria-label={`Filter ${section} by category`}><option value="">All categories</option>{categoryOptions.map((category) => <option key={category.id} value={category.id}>{category.label}</option>)}</select></label>}
              {canShowMap && <div className="view-switch" role="group" aria-label="Choose map or list view">
                <button className={layout === "map" ? "view-active" : ""} onClick={() => setLayout("map")} aria-pressed={layout === "map"}>Map</button>
                <button className={layout === "list" ? "view-active" : ""} onClick={() => setLayout("list")} aria-pressed={layout === "list"}>List</button>
              </div>}
            </div>
          </div>
          <div className="active-filter-row">
            {kindFilter !== "all" && <button className="filter-chip" onClick={() => setKindFilter("all")}>{kindLabels[kindFilter]} <span aria-hidden="true">×</span></button>}
            {categoryFilter && <button className="filter-chip" onClick={() => setCategoryFilter("")}>{categoryOptions.find((category) => category.id === categoryFilter)?.label ?? categoryFilter} <span aria-hidden="true">×</span></button>}
            {filterIds.map((id) => <button className="filter-chip" key={id} onClick={() => setFilterIds((current) => current.filter((value) => value !== id))}>{entityById.get(id)?.title ?? id} <span aria-hidden="true">×</span></button>)}
            {(kindFilter !== "all" || categoryFilter || filterIds.length > 0) && <button className="text-button" onClick={() => { setKindFilter("all"); setCategoryFilter(""); setFilterIds([]); }}>Clear filters</button>}
          </div>
          <div className={`explorer-body ${layout === "list" ? "explorer-list-mode" : ""}`}>
          {canShowMap && layout === "map" && <div className="map-frame"><AtlasMap visibleEventIds={visibleMapIds} selectedId={focusedEntity?.kind === "event" ? focusedEntity.id : null} onSelect={(id) => { focusEntity(id); router.push(recordHref(id)); }} /><div className="map-status">Demo records · approximate locations</div></div>}
            <div className="record-list" aria-label="Matching records">
              {records.length ? records.map((entity) => <EntityCard key={entity.id} entity={entity} focused={atlas.focusId === entity.id} pinned={atlas.pinnedIds.includes(entity.id)} watched={watchIds.includes(entity.id)} href={profileHref(entity.id)} onPin={() => toggleId("pinnedIds", entity.id)} onWatch={() => toggleWatch(entity.id)} />)
                : <div className="empty-state"><h2>No records match this view</h2><p>This category has no catalog records yet. The category is ready for future sourced entries.</p><button className="button button-quiet" onClick={() => { setKindFilter("all"); setCategoryFilter(""); setFilterIds([]); }}>Clear filters</button></div>}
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
              <button className="search-result-main" onClick={() => selectSearchResult(entity.id)}><strong>{entity.title}</strong><small>{kindLabels[entity.kind]}{entity.recordType ? ` · ${entity.recordType.replaceAll("_", " ")}` : ""}</small></button>
              <button className="icon-button" onClick={() => toggleId("pinnedIds", entity.id)} aria-label={`Pin ${entity.title} to atlas`}>{atlas.pinnedIds.includes(entity.id) ? "✓" : "+"}</button>
            </div>)}
          </div>) : <p className="search-empty">No match. Try a country, technology, company, program, or event.</p>}
          <div className="search-footer"><span>Press Esc to close</span><button onClick={() => { setSearch(""); setSearchOpen(false); }}>Clear search</button></div>
        </div>}
      </div>
      <div className="header-status">Demo · no live feed</div>
    </header>
    <div className="app-layout">
      <nav className="side-nav" aria-label="Primary navigation">
        <div className="nav-heading">WORKSPACE</div>
        {navItems.map((item) => <Link key={item.section} href={navHref(item.href)} className={`side-nav-link ${section === item.section ? "side-nav-active" : ""}`} aria-current={section === item.section ? "page" : undefined}>{item.label}</Link>)}
        <div className="nav-footer"><strong>DEMO WORKSPACE</strong><span>Historical sources + synthetic fixtures</span><span>Static prototype · v0.1</span></div>
      </nav>
      <div className="page-columns">
        <section className="primary-column">
          <div className="page-heading"><div><h1>{profileProgramId ? "Northrop F-20 Tigershark" : profileEntityId ? entityById.get(profileEntityId)?.title : sectionInfo.title}</h1></div>{profileProgramId && <span className="historical-badge">Sourced historical demo · no live feed</span>}</div>
          {mainSurface}
        </section>
        <div className="right-column">
          <AtlasContext state={atlas} onFocus={focusEntity} onRemove={removeId} onClear={() => commitAtlas(EMPTY_ATLAS)} onUndo={() => { const previous = history.at(-1); if (previous) { setAtlas(previous); setHistory((items) => items.slice(0, -1)); } }} canUndo={history.length > 0} onSave={() => setIsNaming(true)} copyLink={copyAtlasLink} />
          {isNaming && <div className="save-atlas-form panel"><label htmlFor="atlas-name">Name this atlas</label><input id="atlas-name" value={savedName} onChange={(event) => setSavedName(event.target.value)} placeholder="e.g. Autonomy and industry" maxLength={60} onKeyDown={(event) => { if (event.key === "Enter") saveAtlas(); if (event.key === "Escape") setIsNaming(false); }} /><div><button className="button button-primary" onClick={saveAtlas}>Save atlas</button><button className="button button-quiet" onClick={() => setIsNaming(false)}>Cancel</button></div></div>}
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
    <article className="panel method-card"><p className="eyebrow">U.S. ORGANIZATIONS</p><h2>Starter directory, not a complete registry</h2><p>The U.S. Government directory currently indexes selected federal branches, defense departments, military services, agencies, innovation offices, and government research laboratories. Each public reference links to its official source; coverage is incomplete.</p></article>
    <article className="panel method-card"><p className="eyebrow">ATLAS CONTEXT</p><h2>Relationships are explicit</h2><p>Historical record links retain their documented roles, association scope, and evidence citations. Venue and equipment context are separated from direct participation. The prototype does not infer interests from passive browsing or claim to use machine learning.</p></article>
    <article className="panel method-card"><p className="eyebrow">SOURCE HANDLING</p><h2>Dates keep their documented precision</h2><p>Event and procurement dates remain at year, month, or day precision as stated in the seed. Unknown clock times remain unknown. Source publication dates are shown separately from event dates. A cited source supports a claim but does not by itself make every claim verified.</p></article>
    <article className="panel method-card"><p className="eyebrow">GEOGRAPHY & SAFETY</p><h2>Map pins are approximate historical places</h2><p>F-20 pins use coarse site or waypoint coordinates from the historical seed and are labeled approximate. Do not publish precise live operational locations, routes, movements, or predicted destinations for military assets.</p></article>
  </div>;
}
