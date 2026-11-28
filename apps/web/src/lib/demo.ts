import { f20AtlasEntities, f20RelationEdges } from "@/lib/f20-data";

export type EntityKind =
  | "country"
  | "sector"
  | "branch"
  | "organization"
  | "company"
  | "program"
  | "initiative"
  | "equipment"
  | "person"
  | "opportunity"
  | "contract"
  | "event";

export type DemoEntity = {
  id: string;
  title: string;
  kind: EntityKind;
  summary: string;
  synthetic: boolean;
  dataset?: "synthetic_fixture" | "sourced_historical_demo";
  aliases?: string[];
  date?: string;
  datePrecision?: string;
  dateNote?: string;
  location?: string;
  coordinates?: [number, number];
  geographicPrecision?: string;
  recordType?: string;
  recordStatus?: string;
  sourceIds?: string[];
  evidence?: Array<{ source_id: string; locator: string }>;
  tagIds?: string[];
  associations?: Array<{
    entity_id: string; group: string; role: string; role_label: string;
    scope: "direct" | "context" | "venue_context" | "equipment_context";
    via_id: string | null; relationship_id: string; evidence: Array<{ source_id: string; locator: string }>;
  }>;
  locations?: Array<{ place_id: string; role: string }>;
  parentIds: string[];
};

export type DemoEvent = DemoEntity & {
  kind: "event";
  category: string;
  occurredAt: string;
  verification: "synthetic";
};

// These fixtures are intentionally invented and exist only to demonstrate the UI.
// They do not describe real countries, organizations, companies, programs, or awards.
export const demoEntities: DemoEntity[] = [
  {
    id: "place-example",
    title: "Example Republic",
    kind: "country",
    summary: "Illustrative country profile for testing geographic exploration.",
    synthetic: true,
    parentIds: [],
  },
  {
    id: "sector-autonomy",
    title: "Autonomous systems",
    kind: "sector",
    summary: "Synthetic technology area used to demonstrate sector-level discovery.",
    synthetic: true,
    parentIds: [],
  },
  {
    id: "branch-example",
    title: "Example Land Service",
    kind: "branch",
    summary: "Invented service profile for demonstrating organization relationships.",
    synthetic: true,
    parentIds: ["place-example"],
  },
  {
    id: "org-example-lab",
    title: "Example Applied Research Office",
    kind: "organization",
    summary: "Synthetic public institution profile used in the prototype.",
    synthetic: true,
    parentIds: ["place-example"],
  },
  {
    id: "company-example-systems",
    title: "Example Systems Company",
    kind: "company",
    summary: "Invented company profile; no real company or contract is represented.",
    synthetic: true,
    parentIds: ["place-example", "sector-autonomy"],
  },
  {
    id: "program-example-resilience",
    title: "Resilience Technology Demonstration",
    kind: "program",
    summary: "Synthetic program record for showing how programs connect to sectors and events.",
    synthetic: true,
    parentIds: ["sector-autonomy", "branch-example"],
  },
  {
    id: "opportunity-example-call",
    title: "Open Systems Challenge",
    kind: "opportunity",
    summary: "Invented opportunity record. Dates, sponsor, and terms are not real.",
    synthetic: true,
    date: "2026-10-15",
    parentIds: ["program-example-resilience", "org-example-lab"],
  },
  {
    id: "contract-example-award",
    title: "Prototype Integration Award · AO-001",
    kind: "contract",
    summary: "Fictional award record used to demonstrate a company-to-program link.",
    synthetic: true,
    date: "2026-09-02",
    parentIds: ["company-example-systems", "program-example-resilience"],
  },
];

export const demoEvents: DemoEvent[] = [
  {
    id: "demo-001",
    title: "Regional energy policy forum",
    kind: "event",
    category: "Policy",
    location: "North Atlantic (synthetic region)",
    coordinates: [-18, 52],
    date: "2026-11-26",
    occurredAt: "2026-11-26",
    summary: "Synthetic example showing an event and its source-assessment workflow.",
    verification: "synthetic",
    synthetic: true,
    parentIds: ["place-example", "org-example-lab"],
  },
  {
    id: "demo-002",
    title: "Maritime resilience workshop",
    kind: "event",
    category: "Geopolitical",
    location: "Western Pacific (synthetic region)",
    coordinates: [145, 20],
    date: "2026-11-24",
    occurredAt: "2026-11-24",
    summary: "Synthetic example for map layers, context building, and timeline exploration.",
    verification: "synthetic",
    synthetic: true,
    parentIds: ["place-example", "sector-autonomy", "program-example-resilience"],
  },
  {
    id: "demo-003",
    title: "Industrial supply-chain roundtable",
    kind: "event",
    category: "Industry",
    location: "Central Europe (synthetic region)",
    coordinates: [12, 48],
    date: "2026-11-21",
    occurredAt: "2026-11-21",
    summary: "Synthetic example linking a public event to industry context.",
    verification: "synthetic",
    synthetic: true,
    parentIds: ["sector-autonomy", "company-example-systems"],
  },
  {
    id: "demo-004",
    title: "Procurement transparency briefing",
    kind: "event",
    category: "Procurement",
    location: "East Africa (synthetic region)",
    coordinates: [37, 4],
    date: "2026-11-18",
    occurredAt: "2026-11-18",
    summary: "Synthetic example of a public procurement announcement record.",
    verification: "synthetic",
    synthetic: true,
    parentIds: ["program-example-resilience", "opportunity-example-call", "contract-example-award"],
  },
];

export const allDemoEntities: DemoEntity[] = [...demoEntities, ...demoEvents, ...f20AtlasEntities];
export const entityById = new Map(allDemoEntities.map((entity) => [entity.id, entity]));

export const relationEdges = [
  { from: "place-example", to: "branch-example", reason: "Based in this synthetic country profile" },
  { from: "place-example", to: "org-example-lab", reason: "Located in this synthetic country profile" },
  { from: "place-example", to: "company-example-systems", reason: "Example company profile in this geography" },
  { from: "place-example", to: "demo-001", reason: "Associated with this synthetic region" },
  { from: "place-example", to: "demo-002", reason: "Associated with this synthetic region" },
  { from: "sector-autonomy", to: "branch-example", reason: "Illustrative sector and service relationship" },
  { from: "sector-autonomy", to: "company-example-systems", reason: "Tagged to the same synthetic sector" },
  { from: "sector-autonomy", to: "program-example-resilience", reason: "Program filed under this synthetic sector" },
  { from: "sector-autonomy", to: "demo-002", reason: "Same synthetic technology theme" },
  { from: "sector-autonomy", to: "demo-003", reason: "Same synthetic technology theme" },
  { from: "branch-example", to: "program-example-resilience", reason: "Illustrative program relationship" },
  { from: "org-example-lab", to: "opportunity-example-call", reason: "Example opportunity associated with this office" },
  { from: "org-example-lab", to: "demo-001", reason: "Example event associated with this office" },
  { from: "company-example-systems", to: "contract-example-award", reason: "Example recipient shown in the synthetic award" },
  { from: "company-example-systems", to: "demo-003", reason: "Same synthetic industry context" },
  { from: "program-example-resilience", to: "opportunity-example-call", reason: "Example opportunity connected to this program" },
  { from: "program-example-resilience", to: "contract-example-award", reason: "Example award connected to this program" },
  { from: "program-example-resilience", to: "demo-002", reason: "Same synthetic program context" },
  { from: "program-example-resilience", to: "demo-004", reason: "Same synthetic procurement context" },
  { from: "opportunity-example-call", to: "contract-example-award", reason: "Illustrative opportunity-to-award link" },
  { from: "opportunity-example-call", to: "demo-004", reason: "Same synthetic procurement context" },
] as const;

export const allRelationEdges = [...relationEdges, ...f20RelationEdges];

export const kindLabels: Record<EntityKind, string> = {
  country: "Country",
  sector: "Technology",
  branch: "Branch",
  organization: "Organization",
  company: "Company",
  program: "Program",
  initiative: "Initiative",
  equipment: "Equipment",
  person: "Person",
  opportunity: "Opportunity",
  contract: "Contract",
  event: "Event",
};

export type WorkspaceSection =
  | "overview"
  | "explore"
  | "programs"
  | "companies"
  | "contracts"
  | "briefings"
  | "saved"
  | "watchlist"
  | "methodology";

export const navItems: Array<{ label: string; href: string; section: WorkspaceSection }> = [
  { label: "Overview", href: "/", section: "overview" },
  { label: "Explore", href: "/atlas", section: "explore" },
  { label: "Programs & opportunities", href: "/programs", section: "programs" },
  { label: "Companies", href: "/companies", section: "companies" },
  { label: "Awards & contracts", href: "/contracts", section: "contracts" },
  { label: "Briefings", href: "/briefings", section: "briefings" },
  { label: "Watching", href: "/watchlist", section: "watchlist" },
  { label: "Saved atlases", href: "/saved", section: "saved" },
  { label: "Methodology", href: "/methodology", section: "methodology" },
];
