"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AtlasMap } from "@/components/atlas-map";
import { f20Seed, f20TagById, f20Tags, f20SourceById, f20EntityById, f20PlaceById, f20RecordById, associationReason, recordDisplayDate, tagLabels, type F20Association, type F20Event, type F20Procurement } from "@/lib/f20-data";
import { categoriesForEntity } from "@/lib/catalog-taxonomy";
import { allDemoEntities, entityById, type DemoEntity } from "@/lib/demo";

type AtlasState = { focusId: string | null; pinnedIds: string[]; compareIds: string[] };
type HistoricalRecord = F20Event | F20Procurement;

const eventRecords = f20Seed.events;
const procurementRecords = f20Seed.procurement_records;
const allRecords: HistoricalRecord[] = [...eventRecords, ...procurementRecords];
const recordById = f20RecordById;

function relationshipForEntity(id: string) {
  for (const record of allRecords) {
    const association = record.associations.find((item) => item.entity_id === id && item.scope === "direct")
      ?? record.associations.find((item) => item.entity_id === id);
    if (association) return { role: association.role_label, scope: association.scope, reason: associationReason(association), evidence: association.evidence };
  }
  const edge = f20Seed.relationships.find((relationship) => relationship.from_id === id || relationship.to_id === id);
  if (edge) return { role: edge.predicate.replaceAll("_", " "), scope: "direct" as const, reason: edge.reason, evidence: edge.evidence };
  const supplier = f20Seed.supplier_roles.find((item) => item.company_id === id);
  if (supplier) return { role: supplier.role.replaceAll("_", " "), scope: "equipment_context" as const, reason: `${supplier.role.replaceAll("_", " ")} for ${supplier.component}; this does not establish an executed subcontract.`, evidence: supplier.evidence };
  return { role: "Related entity", scope: "context" as const, reason: "Connected in the historical seed; inspect linked records for its documented role.", evidence: [] as Array<{ source_id: string; locator: string }> };
}

function ScopeLabel({ scope }: { scope: F20Association["scope"] }) {
  const labels: Record<F20Association["scope"], string> = {
    direct: "Directly documented",
    context: "Broader program context",
    venue_context: "Venue context",
    equipment_context: "Equipment context",
  };
  return <span className={`scope-label scope-${scope}`}>{labels[scope]}</span>;
}

export function EvidenceList({ evidence, compact = false }: { evidence?: Array<{ source_id: string; locator: string }>; compact?: boolean }) {
  if (!evidence?.length) return <span className="source-missing">No source citation in this seed record.</span>;
  return <ul className={`evidence-list ${compact ? "evidence-compact" : ""}`}>
    {evidence.map((entry, index) => {
      const source = f20SourceById.get(entry.source_id);
      if (!source) return <li key={`${entry.source_id}-${index}`}>Unknown source reference: {entry.source_id} · {entry.locator}</li>;
      return <li key={`${entry.source_id}-${index}`}>
        <a href={source.url} target="_blank" rel="noreferrer">{source.publisher}: {source.title}</a>
        <span>{entry.locator}{source.published_date ? ` · source date ${source.published_date}` : ""}</span>
      </li>;
    })}
  </ul>;
}

export function F20Associations({ record, onFocus, onPin, pinnedIds, hrefForRecord }: {
  record: HistoricalRecord;
  onFocus: (id: string) => void;
  onPin?: (id: string) => void;
  pinnedIds?: string[];
  hrefForRecord?: (id: string) => string;
}) {
  const associations = record.associations;
  return <div className="f20-associations">
    {associations.map((association) => {
      const entity = f20EntityById.get(association.entity_id);
      if (!entity) return null;
      return <div className="f20-association" key={association.relationship_id}>
        <div className="association-main">
          <div className="association-labels"><span className="association-role">{association.role_label}</span><ScopeLabel scope={association.scope} /></div>
          {hrefForRecord ? <Link href={hrefForRecord(entity.id)} className="association-entity">{entity.name}</Link> : <button className="association-entity" onClick={() => onFocus(entity.id)}>{entity.name}</button>}
          <p>{associationReason(association)}</p>
          <div className="association-source">Evidence: {association.evidence.length ? association.evidence.map((item, index) => {
            const source = f20SourceById.get(item.source_id);
            return source ? <a key={`${item.source_id}-${index}`} href={source.url} target="_blank" rel="noreferrer">{source.publisher} · {item.locator}</a> : <span key={`${item.source_id}-${index}`}>{item.source_id} · {item.locator}</span>;
          }) : <span>not supplied</span>}</div>
        </div>
        {onPin && <button className="button button-small" onClick={() => onPin(entity.id)} aria-pressed={pinnedIds?.includes(entity.id) ?? false}>{pinnedIds?.includes(entity.id) ? "Pinned" : "Keep in atlas"}</button>}
      </div>;
    })}
  </div>;
}

function RecordEvidence({ record }: { record: HistoricalRecord }) {
  const locations = "locations" in record ? record.locations : [];
  return <details className="record-evidence">
    <summary>Evidence and documented associations <span>{record.evidence.length} sources · {record.associations.length} links</span></summary>
    <div className="record-evidence-body">
      <h4>Record sources</h4><EvidenceList evidence={record.evidence} compact />
      <h4>Linked entities, roles, and evidence</h4>
      <div className="f20-associations">
        {record.associations.map((association) => {
          const entity = f20EntityById.get(association.entity_id);
          if (!entity) return null;
          const sourceNames = [...new Set(association.evidence.map((item) => f20SourceById.get(item.source_id)?.publisher ?? item.source_id))];
          return <div className="f20-association" key={association.relationship_id}>
            <div className="association-main"><div className="association-labels"><strong className="association-role">{association.role_label}</strong><ScopeLabel scope={association.scope} /></div>
              <span className="association-entity-static">{entity.name}</span>
              <p>{associationReason(association)}</p><div className="association-source">Evidence: {sourceNames.join(", ") || "not supplied"}</div>
            </div>
          </div>;
        })}
      </div>
      {locations.length > 0 && <><h4>Location documentation</h4><ul className="location-evidence">{locations.map((location, index) => {
        const place = f20PlaceById.get(location.place_id);
        return <li key={`${location.place_id}-${index}`}><strong>{place?.name ?? location.place_id}</strong> · {location.role.replaceAll("_", " ")} · approximate {place?.coordinate_precision ?? "coordinate"} pin{place?.region ? ` · ${place.region}` : ""}</li>;
      })}</ul></>}
    </div>
  </details>;
}

function amountLabel(record: F20Procurement) {
  return record.amounts.map((amount) => {
    const value = new Intl.NumberFormat("en-US", { style: "currency", currency: amount.currency, maximumFractionDigits: 0 }).format(amount.amount);
    const priceYear = amount.price_year ? ` (${amount.price_year} dollars)` : "";
    const approx = amount.approximate ? "approximately " : "";
    return `${approx}${value}${priceYear} · ${amount.basis.replaceAll("_", " ")}`;
  });
}

function procurementKindLabel(kind: string) {
  const labels: Record<string, string> = {
    proposed_export: "Proposed export",
    memorandum_of_agreement: "Memorandum of agreement",
    competitive_bid: "Competitive bid",
    contract_award: "Awarded contract",
    unsolicited_proposal: "Unsolicited proposal",
    congressional_notification: "Congressional notification",
    competition: "Procurement competition",
    coproduction_competition: "Coproduction competition",
  };
  return labels[kind] ?? kind.replaceAll("_", " ");
}

function statusLabel(status: string) {
  return status.replaceAll("_", " ");
}

function recordMatches(record: HistoricalRecord, filters: Record<string, string>) {
  const tags = record.tag_ids.map((id) => f20TagById.get(id)).filter(Boolean);
  const selectedTags = [filters.activity, filters.topic, filters.outcome].filter(Boolean);
  if (selectedTags.some((id) => !record.tag_ids.includes(id))) return false;
  if (filters.initiative && !record.associations.some((association) => association.entity_id === filters.initiative && (association.group === "initiative" || association.group === "program"))) return false;
  if (filters.military && !record.associations.some((association) => association.group === "military" && association.entity_id === filters.military)) return false;
  if (filters.companyRole && !record.associations.some((association) => ["contractor", "supplier", "subcontractor"].includes(association.group) && association.role === filters.companyRole)) return false;
  return tags.length > 0 || selectedTags.length === 0;
}

function SelectFilter({ label, value, options, onChange }: { label: string; value: string; options: Array<{ value: string; label: string }>; onChange: (value: string) => void }) {
  return <label className="f20-filter"><span>{label}</span><select value={value} onChange={(event) => onChange(event.target.value)}><option value="">Any</option>{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>;
}

function HistoricalRecordCard({ record, focusedId, pinnedIds, onFocus, onPin, onCompare, hrefForRecord }: {
  record: HistoricalRecord; focusedId: string | null; pinnedIds: string[]; onFocus: (id: string) => void; onPin: (id: string) => void; onCompare: (id: string) => void; hrefForRecord: (id: string) => string;
}) {
  const isProcurement = "parties" in record;
  return <article className={`f20-record-card panel ${focusedId === record.id ? "f20-record-focused" : ""}`} id={`record-${record.id}`}>
    <div className="f20-record-head"><div><span className="historical-badge">SOURCED HISTORICAL DEMO</span><span className="f20-record-kind">{isProcurement ? procurementKindLabel(record.kind) : record.kind.replaceAll("_", " ")}</span></div><span className="f20-record-status">{statusLabel(isProcurement ? record.status : record.status)}</span></div>
    <h3><button className="record-title-button" onClick={() => onFocus(record.id)}>{"title" in record ? record.title : record.name}</button></h3>
    <p className="f20-record-description">{record.description}</p>
    <div className="f20-record-facts"><span><strong>Date</strong>{recordDisplayDate(record)}</span>
      {"parties" in record && record.quantity !== null && <span><strong>Quantity</strong>{record.quantity} · {record.quantity_basis}</span>}
      {"parties" in record && amountLabel(record).map((amount) => <span key={amount}><strong>Reported amount</strong>{amount}</span>)}
      {"parties" in record && record.date_note && <span><strong>Date note</strong>{record.date_note}</span>}
      {"locations" in record && record.locations.map((location) => { const place = f20PlaceById.get(location.place_id); return <span key={location.place_id}><strong>Location · approximate pin</strong>{place?.name ?? location.place_id} · {location.role.replaceAll("_", " ")}</span>; })}
    </div>
    <div className="f20-tags">{tagLabels(record.tag_ids).map((tag) => <span key={`${record.id}-${tag}`}>{tag}</span>)}</div>
    <div className="f20-card-actions"><button className="button button-small" onClick={() => onFocus(record.id)}>{focusedId === record.id ? "In focus" : "Focus"}</button><button className="button button-small" onClick={() => onPin(record.id)} aria-pressed={pinnedIds.includes(record.id)}>{pinnedIds.includes(record.id) ? "Pinned" : "Pin"}</button><button className="button button-small" onClick={() => onCompare(record.id)}>Compare</button><Link className="button button-small" href={hrefForRecord(record.id)}>Open record page</Link></div>
    <RecordEvidence record={record} />
    <F20Associations record={record} onFocus={onFocus} onPin={onPin} pinnedIds={pinnedIds} hrefForRecord={hrefForRecord} />
  </article>;
}

export function F20ProgramProfile({ atlas, onFocus, onPin, onCompare, recordHref, openF20Profile }: {
  atlas: AtlasState; onFocus: (id: string) => void; onPin: (id: string) => void; onCompare: (id: string) => void; recordHref: (id: string) => string; openF20Profile: () => void;
}) {
  const [filters, setFilters] = useState({ activity: "", topic: "", outcome: "", initiative: "", military: "", companyRole: "" });
  const [layout, setLayout] = useState<"map" | "list">("map");
  const selectedRecords = useMemo(() => allRecords.filter((record) => recordMatches(record, filters)), [filters]);
  const selectedEvents = selectedRecords.filter((record): record is F20Event => !("parties" in record));
  const selectedProcurement = selectedRecords.filter((record): record is F20Procurement => "parties" in record);
  const activityOptions = f20Tags.filter((tag) => tag.group === "activity").map((tag) => ({ value: tag.id, label: tag.label }));
  const topicOptions = f20Tags.filter((tag) => tag.group === "topic").map((tag) => ({ value: tag.id, label: tag.label }));
  const outcomeOptions = f20Tags.filter((tag) => tag.group === "outcome").map((tag) => ({ value: tag.id, label: tag.label }));
  const associationRecords = [...eventRecords, ...procurementRecords];
  const initiativeOptions = [...new Set(associationRecords.flatMap((record) => record.associations.filter((association) => association.group === "initiative" || association.group === "program").map((association) => association.entity_id)))].map((id) => ({ value: id, label: f20EntityById.get(id)?.name ?? id }));
  const militaryOptions = [...new Set(associationRecords.flatMap((record) => record.associations.filter((association) => association.group === "military").map((association) => association.entity_id)))].map((id) => ({ value: id, label: f20EntityById.get(id)?.name ?? id }));
  const companyRoleOptions = [...new Set(associationRecords.flatMap((record) => record.associations.filter((association) => ["contractor", "supplier", "subcontractor"].includes(association.group)).map((association) => association.role)))].map((role) => ({ value: role, label: role.replaceAll("_", " ") }));
  const clearFilters = () => setFilters({ activity: "", topic: "", outcome: "", initiative: "", military: "", companyRole: "" });

  return <div className="f20-profile">
    <div className="f20-data-banner"><span className="historical-badge">SOURCED HISTORICAL DEMO</span><span>Records describe historical public documentation. This is not a live intelligence feed.</span></div>
    <section className="f20-profile-overview panel" aria-labelledby="f20-overview-title">
      <div><p className="eyebrow">PROGRAM PROFILE · {f20Seed.profile.status.toUpperCase()}</p><h2 id="f20-overview-title">{f20Seed.profile.title}</h2><p>{f20Seed.profile.summary}</p></div>
      <div className="f20-metrics"><div><strong>{f20Seed.profile.completed_airframes}</strong><span>Preproduction airframes flown</span></div><div><strong>{f20Seed.profile.f20_aircraft_sold}</strong><span>F-20 aircraft sold</span></div><div><strong>{f20Seed.profile.f20_production_awards}</strong><span>F-20 production awards</span></div></div>
      <div className="f20-profile-links"><button className="button button-primary" onClick={openF20Profile}>Set F-20 as atlas focus</button><button className="button button-small" onClick={() => onPin("program-f20")}>{atlas.pinnedIds.includes("program-f20") ? "F-20 pinned" : "Pin F-20 context"}</button><a href="#f20-timeline">Timeline and procurement ↓</a></div>
      <div className="f20-profile-sources"><strong>Profile evidence</strong><EvidenceList evidence={f20Seed.profile.evidence} compact /></div>
    </section>

    <section className="f20-exploration panel" aria-labelledby="f20-exploration-title">
      <div className="f20-section-heading"><div><p className="eyebrow">CONNECTED EXPLORATION</p><h2 id="f20-exploration-title">Start from any linked record</h2></div><p>Follow companies, initiatives, branches, equipment, events, or procurement records. Your pinned atlas context stays in place.</p></div>
      <div className="f20-related-grid">{["northrop", "usaf", "usn", "general-electric", "aircraft-f20", "program-adf"].map((id) => {
        const entity = f20EntityById.get(id);
        if (!entity) return null;
        const relation = relationshipForEntity(id);
        return <div className="f20-related-card" key={id}><span>{entity.kind.replaceAll("_", " ")} · {relation.role}</span><span className={`scope-label scope-${relation.scope}`}>{relation.scope.replaceAll("_", " ")}</span><button onClick={() => onFocus(id)}>{entity.name}</button><p>{relation.reason}</p><div className="association-source">Evidence: {relation.evidence.length ? relation.evidence.map((item, index) => { const source = f20SourceById.get(item.source_id); return source ? <a key={`${item.source_id}-${index}`} href={source.url} target="_blank" rel="noreferrer">{source.publisher} · {item.locator}</a> : <span key={`${item.source_id}-${index}`}>{item.source_id}</span>; }) : <span>not supplied</span>}</div><button className="f20-pin-link" onClick={() => onPin(id)}>{atlas.pinnedIds.includes(id) ? "Pinned" : "Keep pinned"}</button></div>;
      })}</div>
    </section>

    <section className="f20-exploration panel" aria-labelledby="f20-suppliers-title">
      <div className="f20-section-heading"><div><p className="eyebrow">DOCUMENTED EQUIPMENT ROLES</p><h2 id="f20-suppliers-title">Suppliers connected through equipment</h2></div><p>These are supplier roles tied to components or equipment. The seed does not establish an executed subcontract or make a supplier an event participant.</p></div>
      <div className="f20-source-grid">{f20Seed.supplier_roles.map((supplier, index) => {
        const company = f20EntityById.get(supplier.company_id);
        const equipment = f20EntityById.get(supplier.equipment_id);
        return <article key={`${supplier.equipment_id}-${supplier.company_id}-${supplier.role}-${index}`}>
          <span className="scope-label scope-equipment_context">Equipment context · {supplier.role.replaceAll("_", " ")}</span>
          <button className="association-entity" onClick={() => onFocus(supplier.company_id)}>{company?.name ?? supplier.company_id}</button>
          <span>{supplier.component} · {equipment?.name ?? supplier.equipment_id}</span>
          <span>Contract instrument status: {supplier.contract_status.replaceAll("_", " ")}; no verified subcontract is asserted.</span>
          <EvidenceList evidence={supplier.evidence} compact />
        </article>;
      })}</div>
    </section>

    <section className="f20-exploration panel" aria-labelledby="f20-flow-title">
      <div className="f20-section-heading"><div><p className="eyebrow">DOCUMENTED PROCUREMENT PATH</p><h2 id="f20-flow-title">Proposal → competition → awarded upgrade</h2></div><p>These are distinct records. The Air Force awarded an existing F-16A upgrade; the F-20 received no production award.</p></div>
      <div className="f20-path-list">{f20Seed.demo_paths[0].steps.filter((id) => recordById.has(id) || eventRecords.some((event) => event.id === id)).map((id, index, list) => {
        const record = recordById.get(id);
        if (!record) return null;
        const label = "parties" in record ? procurementKindLabel(record.kind) : record.kind.replaceAll("_", " ");
        const title = "title" in record ? record.title : record.name;
        return <div className="f20-path-item" key={id}><span>{index + 1}</span><div><small>{label} · {recordDisplayDate(record)}</small><button onClick={() => onFocus(id)}>{title}</button></div>{index < list.length - 1 && <span className="path-arrow" aria-hidden="true">→</span>}</div>;
      })}</div>
    </section>

    <section id="f20-timeline" className="f20-records-section panel" aria-labelledby="f20-timeline-title">
      <div className="f20-section-heading"><div><p className="eyebrow">FILTER THE HISTORICAL RECORD</p><h2 id="f20-timeline-title">Timeline and procurement</h2></div><p>Filters read the seed’s tag groups and association roles. Each category remains separate from your atlas context.</p></div>
      <div className="f20-filter-grid">
        <SelectFilter label="Activity" value={filters.activity} options={activityOptions} onChange={(activity) => setFilters((current) => ({ ...current, activity }))} />
        <SelectFilter label="Topic" value={filters.topic} options={topicOptions} onChange={(topic) => setFilters((current) => ({ ...current, topic }))} />
        <SelectFilter label="Outcome" value={filters.outcome} options={outcomeOptions} onChange={(outcome) => setFilters((current) => ({ ...current, outcome }))} />
        <SelectFilter label="Initiative" value={filters.initiative} options={initiativeOptions} onChange={(initiative) => setFilters((current) => ({ ...current, initiative }))} />
        <SelectFilter label="Military branch/component" value={filters.military} options={militaryOptions} onChange={(military) => setFilters((current) => ({ ...current, military }))} />
        <SelectFilter label="Company role" value={filters.companyRole} options={companyRoleOptions} onChange={(companyRole) => setFilters((current) => ({ ...current, companyRole }))} />
        <button className="button button-quiet f20-clear-filters" onClick={clearFilters}>Clear filters</button>
      </div>
      <div className="f20-count-row"><span><strong>{selectedEvents.length}</strong> timeline events</span><span><strong>{selectedProcurement.length}</strong> procurement records</span>
        <div className="view-switch" role="group" aria-label="Choose map or list view"><button className={layout === "map" ? "view-active" : ""} onClick={() => setLayout("map")} aria-pressed={layout === "map"}>Map</button><button className={layout === "list" ? "view-active" : ""} onClick={() => setLayout("list")} aria-pressed={layout === "list"}>List</button></div>
      </div>
      {layout === "map" && <div className="f20-map-wrap"><AtlasMap visibleEventIds={selectedEvents.map((record) => record.id)} selectedId={atlas.focusId && selectedEvents.some((record) => record.id === atlas.focusId) ? atlas.focusId : null} onSelect={onFocus} /></div>}
      <div className="f20-data-note">Map pins use approximate historical sites or waypoints only. A list alternative is available below.</div>
      <div className="f20-record-list">
        {selectedEvents.length > 0 && <><h3>Timeline events</h3>{selectedEvents.map((record) => <HistoricalRecordCard key={record.id} record={record} focusedId={atlas.focusId} pinnedIds={atlas.pinnedIds} onFocus={onFocus} onPin={onPin} onCompare={onCompare} hrefForRecord={recordHref} />)}</>}
        {selectedProcurement.length > 0 && <><h3>Procurement history</h3>{selectedProcurement.map((record) => <HistoricalRecordCard key={record.id} record={record} focusedId={atlas.focusId} pinnedIds={atlas.pinnedIds} onFocus={onFocus} onPin={onPin} onCompare={onCompare} hrefForRecord={recordHref} />)}</>}
        {!selectedEvents.length && !selectedProcurement.length && <div className="empty-state"><h3>No historical records match these filters</h3><p>Clear one or more filters to broaden the current record view.</p><button className="button button-quiet" onClick={clearFilters}>Reset record filters</button></div>}
      </div>
    </section>

    <section className="f20-research-leads panel" aria-labelledby="f20-leads-title"><p className="eyebrow">EDITORIAL QUEUE</p><h2 id="f20-leads-title">Research leads</h2><p>These are not established procurement outcomes. Keep the reported Bahrain order flagged for further research.</p>
      {f20Seed.research_leads.filter((lead) => lead.id === "bahrain-lead").map((lead) => <article className="research-lead" key={lead.id}><span className="lead-status">Research lead · unverified</span><h3>{lead.title}</h3><p>{lead.description}</p><EvidenceList evidence={lead.evidence} compact /></article>)}
    </section>

    <section className="f20-sources panel" aria-labelledby="f20-sources-title"><p className="eyebrow">TRACEABILITY</p><h2 id="f20-sources-title">Sources in the seed</h2><p>Publication dates below describe the cited source, not the date of each event.</p><div className="f20-source-grid">{f20Seed.sources.map((source) => <article key={source.id}><a href={source.url} target="_blank" rel="noreferrer">{source.publisher} · {source.title}</a><span>{source.source_type.replaceAll("_", " ")}{source.published_date ? ` · published ${source.published_date}` : " · date not documented"}</span></article>)}</div></section>
  </div>;
}

export function HistoricalRecordDetail({ entity, onFocus, onPin, pinnedIds, hrefForRecord }: {
  entity: DemoEntity; onFocus: (id: string) => void; onPin: (id: string) => void; pinnedIds: string[]; hrefForRecord: (id: string) => string;
}) {
  const record = recordById.get(entity.id);
  if (!record) return null;
  const isProcurement = "parties" in record;
  return <section className="historical-detail" aria-labelledby="historical-record-heading">
    <span className="historical-badge">SOURCED HISTORICAL DEMO</span><span className="f20-record-kind">{isProcurement ? procurementKindLabel(record.kind) : record.kind.replaceAll("_", " ")}</span>
    <h3 id="historical-record-heading">{"title" in record ? record.title : record.name}</h3><p>{record.description}</p>
    <div className="detail-facts"><div><span>Event/record date</span><strong>{recordDisplayDate(record)}</strong></div><div><span>Clock time</span><strong>{record.date.local_time ? `${record.date.local_time} ${record.date.timezone ?? ""}` : "Not documented"}</strong></div><div><span>Record status</span><strong>{statusLabel("parties" in record ? record.status : record.status)}</strong></div>
      {entity.location && <div><span>Place / precision</span><strong>{entity.location} · approximate {entity.geographicPrecision ?? "geography"} pin</strong></div>}
      {"parties" in record && record.quantity !== null && <div><span>Quantity basis</span><strong>{record.quantity} · {record.quantity_basis}</strong></div>}
      {"parties" in record && amountLabel(record).map((value) => <div key={value}><span>Reported amount</span><strong>{value}</strong></div>)}
      {"parties" in record && record.contract_identifier === null && <div><span>Contract identifier</span><strong>Not established in cited sources</strong></div>}
    </div>
    <div className="detail-action-row"><button className="button button-small" onClick={() => onPin(entity.id)}>{pinnedIds.includes(entity.id) ? "Pinned to atlas" : "Pin record to atlas"}</button><Link className="button button-small" href={hrefForRecord(entity.id)}>Open standalone record page</Link></div>
    <h4>Evidence</h4><EvidenceList evidence={record.evidence} />
    <h4>Linked records and organizations</h4><F20Associations record={record} onFocus={onFocus} onPin={onPin} pinnedIds={pinnedIds} hrefForRecord={hrefForRecord} />
  </section>;
}

export function F20EntityProfile({ entity, pinnedIds, watched, onPin, onWatch, onUseFilter, onFocus, hrefForRecord }: {
  entity: DemoEntity;
  pinnedIds: string[];
  watched: boolean;
  onPin: (id: string) => void;
  onWatch: (id: string) => void;
  onUseFilter: (id: string) => void;
  onFocus: (id: string) => void;
  hrefForRecord: (id: string) => string;
}) {
  const sourceEntity = f20EntityById.get(entity.id);
  const involvement = allRecords.flatMap((record) => record.associations
    .filter((association) => association.entity_id === entity.id)
    .map((association) => ({ record, association })))
    .sort((a, b) => (b.record.date.start ?? "").localeCompare(a.record.date.start ?? ""));
  const supplierRoles = f20Seed.supplier_roles.filter((role) => role.company_id === entity.id);

  return <div className="entity-profile">
    <section className="panel entity-profile-overview">
      <div className="record-meta"><span className="kind-tag kind-company">{entity.kind.replaceAll("_", " ")}</span>{entity.organizationType && <span className="organization-type-label">{entity.organizationType}</span>}{categoriesForEntity(entity).map((category) => <span className="taxonomy-label" key={category.id}>{category.label}</span>)}<span className="historical-badge">Sourced historical demo</span></div>
      <h2>{entity.title}</h2>
      <p>{sourceEntity?.description ?? entity.summary}</p>
      {entity.sourceUrl && <a className="public-source-link" href={entity.sourceUrl} target="_blank" rel="noreferrer">{entity.sourceLabel ?? "Official source"} ↗</a>}
      <div className="entity-profile-actions">
        <button className={`button button-small ${pinnedIds.includes(entity.id) ? "button-selected" : ""}`} onClick={() => onPin(entity.id)} aria-pressed={pinnedIds.includes(entity.id)}>{pinnedIds.includes(entity.id) ? "Pinned" : "Pin"}</button>
        <button className={`button button-small ${watched ? "button-selected" : ""}`} onClick={() => onWatch(entity.id)} aria-pressed={watched}>{watched ? "Watching" : "Watch"}</button>
        <button className="button button-primary" onClick={() => onUseFilter(entity.id)}>Use as filter in Explore</button>
      </div>
    </section>

    <section className="panel entity-involvement" aria-labelledby="involvement-title">
      <div className="entity-section-heading"><div><h3 id="involvement-title">Recent involvement</h3><p>{involvement.length} linked historical {involvement.length === 1 ? "record" : "records"}</p></div></div>
      {involvement.length ? <div className="involvement-list">{involvement.map(({ record, association }) => <article className="involvement-row" key={`${record.id}-${association.relationship_id}`}>
        <div className="involvement-date">{recordDisplayDate(record)}</div>
        <div className="involvement-main"><Link href={hrefForRecord(record.id)}>{"title" in record ? record.title : record.name}</Link><div className="involvement-meta"><span>{"parties" in record ? procurementKindLabel(record.kind) : record.kind.replaceAll("_", " ")}</span><span>{association.role_label}</span><span>{association.scope.replaceAll("_", " ")}</span></div><p>{associationReason(association)}</p><EvidenceList evidence={association.evidence} compact /></div>
        <button className="button button-small" onClick={() => onPin(record.id)} aria-label={`Pin ${"title" in record ? record.title : record.name}`}>Pin record</button>
      </article>)}</div> : <p className="empty-hint">No direct record links are listed for this entity in the historical demo.</p>}
    </section>

    {supplierRoles.length > 0 && <section className="panel entity-involvement"><h3>Documented supplier roles</h3>{supplierRoles.map((role) => <article className="supplier-role-row" key={`${role.equipment_id}-${role.role}`}><strong>{role.role.replaceAll("_", " ")}</strong><span>{role.component} · {f20EntityById.get(role.equipment_id)?.name ?? role.equipment_id}</span><span>Equipment context · {role.contract_status.replaceAll("_", " ")}; no verified subcontract asserted.</span><EvidenceList evidence={role.evidence} compact /><button className="text-button" onClick={() => onFocus(role.equipment_id)}>Open related equipment →</button></article>)}</section>}

    {entity.jurisdiction === "US" && <section className="panel org-tree-section"><h3>Organization links</h3>{entity.parentIds.length > 0 && <div className="org-link-group"><span>Parent</span>{entity.parentIds.map((id) => entityById.get(id)).filter((item): item is DemoEntity => Boolean(item)).map((item) => <button key={item.id} onClick={() => onFocus(item.id)}>{item.title}</button>)}</div>}{allDemoEntities.some((item) => item.parentIds.includes(entity.id)) && <div className="org-link-group"><span>Components and related offices</span>{allDemoEntities.filter((item) => item.parentIds.includes(entity.id)).map((item) => <button key={item.id} onClick={() => onFocus(item.id)}>{item.title}</button>)}</div>}</section>}
  </div>;
}
