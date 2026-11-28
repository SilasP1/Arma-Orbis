import seed from "@/data/arma-orbis-f20-demo.json";
import type { DemoEntity, EntityKind } from "@/lib/demo";

export type Evidence = { source_id: string; locator: string };
export type HistoricalDate = { start: string | null; end: string | null; precision: string; local_time: string | null; timezone: string | null };
export type F20Association = {
  entity_id: string;
  group: string;
  role: string;
  role_label: string;
  scope: "direct" | "context" | "venue_context" | "equipment_context";
  via_id: string | null;
  relationship_id: string;
  evidence: Evidence[];
};
export type F20Event = {
  id: string; kind: string; name: string; description: string; date: HistoricalDate;
  locations: Array<{ place_id: string; role: string }>; status: string; evidence: Evidence[];
  tag_ids: string[]; associations: F20Association[];
};
export type F20Procurement = {
  id: string; kind: string; status: string; title: string; description: string; date: HistoricalDate;
  date_note: string | null; program_id: string | null;
  parties: Array<{ entity_id: string; role: string }>;
  locations: Array<{ place_id: string; role: string }>; equipment_ids: string[];
  quantity: number | null; quantity_basis: string | null;
  amounts: Array<{ amount: number; currency: string; basis: string; price_year: number | null; approximate: boolean }>;
  contract_identifier: string | null; evidence: Evidence[]; tag_ids: string[]; associations: F20Association[];
};
export type F20Entity = { id: string; kind: string; name: string; description: string; evidence?: Evidence[]; aliases?: string[]; country_code?: string };
export type F20Place = { id: string; name: string; country_code: string; region?: string; geometry?: { type: "Point"; coordinates: [number, number] }; coordinate_precision?: string; timezone?: string };
export type F20Source = { id: string; publisher: string; title: string; url: string; source_type: string; published_date?: string | null };

type F20Seed = {
  dataset_id: string; dataset_kind: string; is_synthetic: boolean; root_entity_id: string;
  profile: { title: string; subtitle: string; summary: string; status: string; development_funding: string; completed_airframes: number; f20_aircraft_sold: number; f20_production_awards: number; delivered_to_customers: number; evidence: Evidence[] };
  sources: F20Source[]; places: F20Place[]; entities: F20Entity[]; events: F20Event[];
  procurement_records: F20Procurement[]; relationships: Array<{ id: string; from_id: string; predicate: string; to_id: string; reason: string; evidence: Evidence[] }>;
  research_leads: Array<{ id: string; status: string; title: string; place_id?: string; description: string; evidence: Evidence[] }>;
  demo_paths: Array<{ entry: string; pinned: string[]; compare?: string[]; steps: string[]; label: string }>;
  tags: Array<{ id: string; label: string; group: string }>;
  supplier_roles: Array<{ equipment_id: string; company_id: string; role: string; component: string; contract_status: string; evidence: Evidence[] }>;
  association_groups: Record<string, string>; association_scopes: Record<string, string>;
};

export const f20Seed = seed as unknown as F20Seed;
export const f20Sources = f20Seed.sources;
export const f20Tags = f20Seed.tags;
export const f20Places = f20Seed.places;
export const f20EntityById = new Map(f20Seed.entities.map((entity) => [entity.id, entity]));
export const f20SourceById = new Map(f20Sources.map((source) => [source.id, source]));
export const f20TagById = new Map(f20Tags.map((tag) => [tag.id, tag]));
export const f20PlaceById = new Map(f20Places.map((place) => [place.id, place]));
export const f20RecordById = new Map<string, F20Event | F20Procurement>([
  ...f20Seed.events.map((record) => [record.id, record] as const),
  ...f20Seed.procurement_records.map((record) => [record.id, record] as const),
]);

export function formatHistoricalDate(date?: HistoricalDate | null) {
  if (!date?.start) return "Date not documented";
  if (date.precision === "year") return `${date.start} (year precision)`;
  if (date.precision === "month") {
    const [year, month] = date.start.split("-");
    const label = new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${year}-${month}-01T00:00:00Z`));
    return `${label} (month precision)`;
  }
  if (date.precision === "day") {
    const label = new Intl.DateTimeFormat("en", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${date.start}T00:00:00Z`));
    return `${label} (day precision)`;
  }
  return `${date.start} (${date.precision} precision)`;
}

export function recordDisplayDate(record: F20Event | F20Procurement) {
  return formatHistoricalDate(record.date);
}

export function tagLabels(ids: string[]) {
  return ids.map((id) => f20TagById.get(id)?.label ?? id);
}

export function associationReason(association: F20Association) {
  const target = f20EntityById.get(association.entity_id)?.name ?? association.entity_id;
  if (association.scope === "equipment_context") {
    const via = association.via_id ? f20EntityById.get(association.via_id)?.name : undefined;
    return `Supplier role connected through ${via ?? "the equipment"}; this does not establish event participation or a subcontract.`;
  }
  if (association.scope === "venue_context") {
    const via = association.via_id ? f20PlaceById.get(association.via_id)?.name : undefined;
    return `Associated through the ${via ?? "documented venue"}; this does not establish participation.`;
  }
  if (association.scope === "context") return `Broader program context: ${target} is connected to this record, but is not listed as a direct participant.`;
  return `Named directly in the source record as ${association.role_label.toLowerCase()}.`;
}

function entityKind(kind: string): EntityKind {
  const mapping: Record<string, EntityKind> = {
    country: "country", technology_sector: "sector", military_branch: "branch", military_component: "branch",
    government_body: "organization", company: "company", program: "program", initiative: "initiative",
    equipment: "equipment", airframe: "equipment", person: "person",
  };
  return mapping[kind] ?? "organization";
}

function placeDetails(locations: Array<{ place_id: string; role: string }>) {
  const preferred = locations.find((location) => location.role === "site" || location.role === "waypoint") ?? locations[0];
  const place = preferred ? f20PlaceById.get(preferred.place_id) : undefined;
  return {
    place,
    location: place ? `${place.name}${place.region ? `, ${place.region}` : ""} · ${preferred.role.replaceAll("_", " ")}` : undefined,
    coordinates: place?.geometry?.coordinates,
    geographicPrecision: place?.coordinate_precision,
    locations,
  };
}

export const f20Entities: DemoEntity[] = f20Seed.entities.map((entity) => ({
  id: entity.id, title: entity.name, kind: entityKind(entity.kind), summary: entity.description,
  synthetic: false, dataset: "sourced_historical_demo", aliases: entity.aliases ?? [],
  sourceIds: entity.evidence?.map((evidence) => evidence.source_id) ?? [], parentIds: [],
  recordType: entity.kind, evidence: entity.evidence ?? [],
}));

export const f20Events: DemoEntity[] = f20Seed.events.map((event) => {
  const place = placeDetails(event.locations);
  return {
    id: event.id, title: event.name, kind: "event", summary: event.description,
    synthetic: false, dataset: "sourced_historical_demo", date: event.date.start ?? undefined,
    datePrecision: event.date.precision, dateNote: event.date.local_time ? `Local time: ${event.date.local_time} ${event.date.timezone ?? ""}` : "Time not documented",
    location: place.location, coordinates: place.coordinates, geographicPrecision: place.geographicPrecision,
    parentIds: event.associations.filter((association) => association.group === "program" && association.scope === "direct").map((association) => association.entity_id),
    recordType: event.kind, recordStatus: event.status, sourceIds: event.evidence.map((evidence) => evidence.source_id),
    evidence: event.evidence, tagIds: event.tag_ids, associations: event.associations, locations: event.locations,
  };
});

export const f20ProcurementEntities: DemoEntity[] = f20Seed.procurement_records.map((record) => {
  const place = placeDetails(record.locations);
  return {
    id: record.id, title: record.title, kind: record.kind === "contract_award" ? "contract" : "opportunity",
    summary: record.description, synthetic: false, dataset: "sourced_historical_demo",
    date: record.date.start ?? undefined, datePrecision: record.date.precision,
    dateNote: record.date_note ?? (record.date.local_time ? `Local time: ${record.date.local_time} ${record.date.timezone ?? ""}` : "Time not documented"),
    location: place.location, coordinates: place.coordinates, geographicPrecision: place.geographicPrecision,
    parentIds: [record.program_id, ...record.associations.filter((association) => association.group === "initiative").map((association) => association.entity_id)].filter((id): id is string => Boolean(id)),
    recordType: record.kind, recordStatus: record.status, sourceIds: record.evidence.map((evidence) => evidence.source_id),
    evidence: record.evidence, tagIds: record.tag_ids, associations: record.associations, locations: record.locations,
  };
});

export const f20AtlasEntities: DemoEntity[] = [...f20Entities, ...f20Events, ...f20ProcurementEntities];
export const f20AtlasEntityById = new Map(f20AtlasEntities.map((entity) => [entity.id, entity]));
export const f20MapEvents = f20Events.filter((event) => event.coordinates);

export const f20RelationEdges = [
  ...f20Seed.relationships.map((relationship) => ({
    from: relationship.from_id, to: relationship.to_id,
    reason: relationship.reason, role: relationship.predicate.replaceAll("_", " "), scope: "direct" as const,
    evidence: relationship.evidence,
  })),
  ...[...f20Seed.events, ...f20Seed.procurement_records].flatMap((record) => record.associations.map((association) => ({
    from: record.id, to: association.entity_id, reason: associationReason(association), role: association.role_label,
    scope: association.scope, evidence: association.evidence,
  }))),
  ...f20Seed.supplier_roles.map((supplier) => ({
    from: supplier.equipment_id, to: supplier.company_id,
    reason: `${f20EntityById.get(supplier.company_id)?.name ?? supplier.company_id} is documented as ${supplier.role.replaceAll("_", " ")} for ${supplier.component}; this seed does not establish an executed subcontract.`,
    role: supplier.role.replaceAll("_", " "), scope: "equipment_context" as const, evidence: supplier.evidence,
  })),
];

export function kindFromRecordType(record: F20Event | F20Procurement): EntityKind {
  return "kind" in record && record.kind === "contract_award" ? "contract" : "opportunity";
}

export function entityForHistoricalRecord(id: string) {
  return f20AtlasEntityById.get(id);
}
