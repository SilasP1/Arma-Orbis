import { f20AtlasEntities, f20RelationEdges, f20Seed } from "@/lib/f20-data";
import { xtechKineticReachEntities, xtechKineticReachRelationEdges } from "@/lib/xtech-kinetic-data";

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
  | "submission"
  | "award"
  | "contract"
  | "event";

export type DemoEntity = {
  id: string;
  title: string;
  kind: EntityKind;
  summary: string;
  synthetic: boolean;
  dataset?: "synthetic_fixture" | "sourced_historical_demo" | "public_reference";
  aliases?: string[];
  date?: string;
  datePrecision?: string;
  dateNote?: string;
  location?: string;
  coordinates?: [number, number];
  geographicPrecision?: string;
  recordType?: string;
  recordStatus?: string;
  amount?: string;
  categoryIds?: string[];
  organizationType?: string;
  jurisdiction?: string;
  sourceUrl?: string;
  sourceLabel?: string;
  externalUrl?: string;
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

// Public program references are directory entries, not claims about currently open solicitations.
export const publicProgramReferences: DemoEntity[] = [
  { id: "ref-sbir-sttr", title: "SBIR / STTR", aliases: ["Small Business Innovation Research", "Small Business Technology Transfer"], kind: "program", summary: "Federal research and development funding pathways for small businesses. This directory reference does not represent a current solicitation.", synthetic: false, dataset: "public_reference", jurisdiction: "US", categoryIds: ["pathway-sbir-sttr"], sourceUrl: "https://www.sbir.gov/about", sourceLabel: "SBIR.gov · program overview", parentIds: ["us-executive"] },
  { id: "ref-army-xtech", title: "Army FUZE xTech", aliases: ["xTech", "xTechSearch", "Army xTech"], kind: "program", summary: "U.S. Army prize competitions for technology solutions. Specific competition records and deadlines are not included in this prototype.", synthetic: false, dataset: "public_reference", jurisdiction: "US", categoryIds: ["pathway-prize-competition", "pathway-xtech"], sourceUrl: "https://armysbir.army.mil/program/xtech/", sourceLabel: "Army SBIR/STTR · xTech", parentIds: ["gov-army-service"] },
  { id: "ref-afwerx-sbir", title: "AFWERX SBIR / STTR", aliases: ["AFWERX", "STRATFI", "TACFI"], kind: "program", summary: "Department of the Air Force SBIR/STTR pathway. No open-topic, award, or deadline status is asserted here.", synthetic: false, dataset: "public_reference", jurisdiction: "US", categoryIds: ["pathway-sbir-sttr", "pathway-service-program"], sourceUrl: "https://afwerx.com/programs/sbir-sttr/sbir-sttr-overview/", sourceLabel: "AFWERX · SBIR/STTR overview", parentIds: ["ref-sbir-sttr", "gov-afwerx"] },
  { id: "ref-diu-cso", title: "DIU Commercial Solutions Opening", aliases: ["DIU", "CSO"], kind: "program", summary: "Defense Innovation Unit commercial solicitation pathway. Individual solicitations are separate opportunity records; none are represented as currently open here.", synthetic: false, dataset: "public_reference", jurisdiction: "US", categoryIds: ["pathway-commercial-solutions"], sourceUrl: "https://www.diu.mil/work-with-us/open-solicitations", sourceLabel: "DIU · open solicitations overview", parentIds: ["gov-diu"] },
  { id: "ref-darpa-baa", title: "DARPA Broad Agency Announcements", aliases: ["DARPA", "BAA"], kind: "program", summary: "DARPA research solicitations are tracked as separate opportunities. This is a directory reference, not an active BAA listing.", synthetic: false, dataset: "public_reference", jurisdiction: "US", categoryIds: ["pathway-baa", "pathway-r-and-d"], sourceUrl: "https://www.darpa.mil/work-with-us/opportunities", sourceLabel: "DARPA · opportunities", parentIds: ["gov-darpa"] },
];

// Public reference organizations for a first U.S. federal directory slice.
export const publicGovernmentEntities: DemoEntity[] = [
  { id: "gov-us-federal", title: "U.S. federal government", aliases: ["United States", "United States government", "Federal government", "U.S. government"], kind: "organization", organizationType: "Federal government", jurisdiction: "US", summary: "Federal government directory root. State and local governments are outside this initial scope.", synthetic: false, dataset: "public_reference", categoryIds: ["gov-federal-government"], sourceUrl: "https://www.usa.gov/branches-of-government", sourceLabel: "USAGov · branches of government", parentIds: [] },
  { id: "gov-judicial", title: "U.S. Federal Judiciary", aliases: ["Federal courts", "Judicial branch"], kind: "organization", organizationType: "Federal branch", jurisdiction: "US", summary: "The judicial branch of the U.S. federal government.", synthetic: false, dataset: "public_reference", categoryIds: ["gov-branch"], sourceUrl: "https://www.uscourts.gov/about-federal-courts", sourceLabel: "U.S. Courts · about federal courts", parentIds: ["gov-us-federal"] },
  { id: "gov-dod", title: "U.S. Department of Defense", aliases: ["DoD", "Department of Defense"], kind: "organization", organizationType: "Cabinet department", jurisdiction: "US", summary: "Federal executive department responsible for the U.S. armed forces.", synthetic: false, dataset: "public_reference", categoryIds: ["gov-department"], sourceUrl: "https://www.defense.gov/About/", sourceLabel: "U.S. Department of Defense · about", parentIds: ["us-executive"] },
  { id: "gov-dhs", title: "U.S. Department of Homeland Security", aliases: ["DHS"], kind: "organization", organizationType: "Cabinet department", jurisdiction: "US", summary: "Federal executive department that includes the U.S. Coast Guard.", synthetic: false, dataset: "public_reference", categoryIds: ["gov-department"], sourceUrl: "https://www.dhs.gov/our-agencies", sourceLabel: "DHS · components and agencies", parentIds: ["us-executive"] },
  { id: "gov-army-dept", title: "Department of the Army", aliases: ["Army Department"], kind: "organization", organizationType: "Military department", jurisdiction: "US", summary: "Military department within the Department of Defense.", synthetic: false, dataset: "public_reference", categoryIds: ["gov-military-department"], sourceUrl: "https://www.army.mil/organization/", sourceLabel: "U.S. Army · organization", parentIds: ["gov-dod"] },
  { id: "gov-navy-dept", title: "Department of the Navy", aliases: ["DON"], kind: "organization", organizationType: "Military department", jurisdiction: "US", summary: "Military department that includes the Navy and Marine Corps.", synthetic: false, dataset: "public_reference", categoryIds: ["gov-military-department"], sourceUrl: "https://www.navy.mil/Leadership/Department-of-the-Navy/", sourceLabel: "U.S. Navy · Department of the Navy", parentIds: ["gov-dod"] },
  { id: "gov-airforce-dept", title: "Department of the Air Force", aliases: ["DAF"], kind: "organization", organizationType: "Military department", jurisdiction: "US", summary: "Military department that includes the Air Force and Space Force.", synthetic: false, dataset: "public_reference", categoryIds: ["gov-military-department"], sourceUrl: "https://www.af.mil/About-Us/", sourceLabel: "U.S. Air Force · about", parentIds: ["gov-dod"] },
  { id: "gov-army-service", title: "U.S. Army", aliases: ["Army"], kind: "organization", organizationType: "Military service", jurisdiction: "US", summary: "Military service organized under the Department of the Army.", synthetic: false, dataset: "public_reference", categoryIds: ["gov-military-service"], sourceUrl: "https://www.army.mil/", sourceLabel: "U.S. Army · official site", parentIds: ["gov-army-dept"] },
  { id: "gov-devcom", title: "Army Combat Capabilities Development Command", aliases: ["DEVCOM"], kind: "organization", organizationType: "Army command", jurisdiction: "US", summary: "Army command that includes the DEVCOM Army Research Laboratory.", synthetic: false, dataset: "public_reference", categoryIds: ["gov-military-command"], sourceUrl: "https://www.devcom.army.mil/", sourceLabel: "DEVCOM · official site", parentIds: ["gov-army-service"] },
  { id: "gov-afmc", title: "Air Force Materiel Command", aliases: ["AFMC"], kind: "organization", organizationType: "Air Force command", jurisdiction: "US", summary: "Air Force command that includes the Air Force Research Laboratory as one of its centers.", synthetic: false, dataset: "public_reference", categoryIds: ["gov-military-command"], sourceUrl: "https://www.afmc.af.mil/About-Us/", sourceLabel: "AFMC · about", parentIds: ["gov-airforce-dept"] },
  { id: "us-marine-corps", title: "U.S. Marine Corps", aliases: ["Marines", "USMC"], kind: "organization", organizationType: "Military service", jurisdiction: "US", summary: "Military service organized under the Department of the Navy.", synthetic: false, dataset: "public_reference", categoryIds: ["gov-military-service"], sourceUrl: "https://www.marines.mil/", sourceLabel: "U.S. Marine Corps · official site", parentIds: ["gov-navy-dept"] },
  { id: "us-space-force", title: "U.S. Space Force", aliases: ["USSF", "Space Force"], kind: "organization", organizationType: "Military service", jurisdiction: "US", summary: "Military service organized under the Department of the Air Force.", synthetic: false, dataset: "public_reference", categoryIds: ["gov-military-service"], sourceUrl: "https://www.spaceforce.mil/About-Us/", sourceLabel: "U.S. Space Force · about", parentIds: ["gov-airforce-dept"] },
  { id: "us-coast-guard", title: "U.S. Coast Guard", aliases: ["USCG", "Coast Guard"], kind: "organization", organizationType: "Armed service · DHS component", jurisdiction: "US", summary: "U.S. armed service organized within the Department of Homeland Security in peacetime.", synthetic: false, dataset: "public_reference", categoryIds: ["gov-military-service", "gov-dhs-component"], sourceUrl: "https://www.uscg.mil/About/", sourceLabel: "U.S. Coast Guard · about", parentIds: ["gov-dhs"] },
  { id: "gov-darpa", title: "Defense Advanced Research Projects Agency", aliases: ["DARPA"], kind: "organization", organizationType: "Defense agency", jurisdiction: "US", summary: "Department of Defense research and development agency.", synthetic: false, dataset: "public_reference", categoryIds: ["gov-defense-agency"], sourceUrl: "https://www.darpa.mil/about-us/about-darpa", sourceLabel: "DARPA · about", parentIds: ["gov-dod"] },
  { id: "gov-diu", title: "Defense Innovation Unit", aliases: ["DIU"], kind: "organization", organizationType: "Defense innovation organization", jurisdiction: "US", summary: "Department of Defense organization that works with commercial technology companies.", synthetic: false, dataset: "public_reference", categoryIds: ["gov-defense-agency", "gov-innovation-office"], sourceUrl: "https://www.diu.mil/about", sourceLabel: "DIU · about", parentIds: ["gov-dod"] },
  { id: "gov-afwerx", title: "AFWERX", aliases: ["Air Force innovation"], kind: "organization", organizationType: "Department innovation office", jurisdiction: "US", summary: "Department of the Air Force innovation organization; linked to its SBIR/STTR pathway reference.", synthetic: false, dataset: "public_reference", categoryIds: ["gov-innovation-office"], sourceUrl: "https://afwerx.com/about/", sourceLabel: "AFWERX · about", parentIds: ["gov-airforce-dept"] },
  { id: "gov-onr", title: "Office of Naval Research", aliases: ["ONR"], kind: "organization", organizationType: "Research funding office", jurisdiction: "US", summary: "Department of the Navy office supporting naval science and technology research.", synthetic: false, dataset: "public_reference", categoryIds: ["gov-research-office"], sourceUrl: "https://www.onr.navy.mil/about-onr", sourceLabel: "ONR · about", parentIds: ["gov-navy-dept"] },
  { id: "gov-afrl", title: "Air Force Research Laboratory", aliases: ["AFRL"], kind: "organization", organizationType: "Government research laboratory", jurisdiction: "US", summary: "The Department of the Air Force's primary scientific research and development center; one of AFMC's centers.", synthetic: false, dataset: "public_reference", categoryIds: ["gov-laboratory"], sourceUrl: "https://afresearchlab.com/about/", sourceLabel: "AFRL · about", parentIds: ["gov-afmc"] },
  { id: "gov-arl", title: "DEVCOM Army Research Laboratory", aliases: ["ARL", "Army Research Lab"], kind: "organization", organizationType: "Government research laboratory", jurisdiction: "US", summary: "The Army's fundamental research laboratory within Army Combat Capabilities Development Command.", synthetic: false, dataset: "public_reference", categoryIds: ["gov-laboratory"], sourceUrl: "https://arl.devcom.army.mil/who-we-are/", sourceLabel: "DEVCOM ARL · who we are", parentIds: ["gov-devcom"] },
  { id: "gov-nrl", title: "U.S. Naval Research Laboratory", aliases: ["NRL", "Naval Research Lab"], kind: "organization", organizationType: "Government research laboratory", jurisdiction: "US", summary: "The Navy's in-house scientific and engineering research laboratory.", synthetic: false, dataset: "public_reference", categoryIds: ["gov-laboratory"], sourceUrl: "https://www.nrl.navy.mil/About-Us/", sourceLabel: "NRL · about", parentIds: ["gov-navy-dept"] },
  { id: "gov-gao", title: "U.S. Government Accountability Office", aliases: ["GAO", "Government Accountability Office"], kind: "organization", organizationType: "Legislative branch agency", jurisdiction: "US", summary: "Independent, nonpartisan agency that works for Congress.", synthetic: false, dataset: "public_reference", categoryIds: ["gov-legislative-agency"], sourceUrl: "https://www.gao.gov/about", sourceLabel: "GAO · about", parentIds: ["us-congress"] },
];

const governmentMetadata: Record<string, Partial<DemoEntity>> = {
  "us-congress": { jurisdiction: "US", organizationType: "Federal branch · legislative", categoryIds: ["gov-branch"], parentIds: ["gov-us-federal"] },
  "us-executive": { jurisdiction: "US", organizationType: "Federal branch · executive", categoryIds: ["gov-branch"], parentIds: ["gov-us-federal"] },
  usaf: { jurisdiction: "US", organizationType: "Military service", categoryIds: ["gov-military-service"], parentIds: ["gov-airforce-dept"], sourceUrl: "https://www.af.mil/About-Us/", sourceLabel: "U.S. Air Force · about" },
  usn: { jurisdiction: "US", organizationType: "Military service", categoryIds: ["gov-military-service"], parentIds: ["gov-navy-dept"], sourceUrl: "https://www.navy.mil/About/" },
  gao: { jurisdiction: "US", organizationType: "Legislative branch agency", categoryIds: ["gov-legislative-agency"], parentIds: ["us-congress"], sourceUrl: "https://www.gao.gov/about", sourceLabel: "GAO · about" },
};

export const allDemoEntities: DemoEntity[] = [...demoEntities, ...demoEvents, ...f20AtlasEntities, ...publicProgramReferences, ...publicGovernmentEntities, ...xtechKineticReachEntities].map((rawEntity) => {
  const entity = governmentMetadata[rawEntity.id] ? {
    ...rawEntity,
    ...governmentMetadata[rawEntity.id],
    parentIds: [...new Set([...rawEntity.parentIds, ...(governmentMetadata[rawEntity.id].parentIds ?? [])])],
  } : rawEntity;
  if (entity.categoryIds?.length) return entity;
  if (entity.dataset === "sourced_historical_demo" && entity.kind === "company") {
    const roles = [...f20Seed.events, ...f20Seed.procurement_records].flatMap((record) => record.associations.filter((association) => association.entity_id === entity.id));
    const ids = roles.flatMap((association) => association.group === "supplier" ? ["company-supplier"] : association.role === "program_prime" || association.role === "developer" ? ["company-prime"] : association.group === "contractor" ? ["company-contractor"] : []);
    if (f20Seed.supplier_roles.some((role) => role.company_id === entity.id)) ids.push("company-supplier");
    return { ...entity, categoryIds: [...new Set(ids.length ? ids : ["company-other"])] };
  }
  if (entity.kind === "company" && entity.synthetic) return { ...entity, categoryIds: ["company-startup", "company-integrator"] };
  if (entity.kind === "contract" || entity.kind === "opportunity") return { ...entity, categoryIds: [entity.recordType ? `record-${entity.recordType}` : "record-other"] };
  if (entity.kind === "program" && entity.dataset === "sourced_historical_demo") return { ...entity, categoryIds: ["pathway-platform-development", "pathway-r-and-d"] };
  if (entity.kind === "program" && entity.synthetic) return { ...entity, categoryIds: ["pathway-synthetic"] };
  return entity;
});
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

export const governmentRelationEdges = [
  { from: "gov-us-federal", to: "us-executive", reason: "One of the three federal government branches" },
  { from: "gov-us-federal", to: "us-congress", reason: "One of the three federal government branches" },
  { from: "gov-us-federal", to: "gov-judicial", reason: "One of the three federal government branches" },
  { from: "us-executive", to: "gov-dod", reason: "Executive department" },
  { from: "us-executive", to: "gov-dhs", reason: "Executive department" },
  { from: "us-congress", to: "gov-gao", reason: "Legislative branch agency" },
  { from: "gov-dod", to: "gov-army-dept", reason: "Military department within DoD" },
  { from: "gov-dod", to: "gov-navy-dept", reason: "Military department within DoD" },
  { from: "gov-dod", to: "gov-airforce-dept", reason: "Military department within DoD" },
  { from: "gov-dod", to: "gov-darpa", reason: "DoD agency" },
  { from: "gov-dod", to: "gov-diu", reason: "DoD organization" },
  { from: "gov-army-dept", to: "gov-army-service", reason: "Military service organized under the department" },
  { from: "gov-army-service", to: "gov-devcom", reason: "Army command" },
  { from: "gov-devcom", to: "gov-arl", reason: "Research laboratory within DEVCOM" },
  { from: "gov-army-service", to: "ref-army-xtech", reason: "Army prize competition program" },
  { from: "gov-navy-dept", to: "usn", reason: "Military service organized under the department" },
  { from: "gov-navy-dept", to: "us-marine-corps", reason: "Military service organized under the department" },
  { from: "gov-navy-dept", to: "gov-onr", reason: "Navy research office" },
  { from: "gov-navy-dept", to: "gov-nrl", reason: "Navy research laboratory" },
  { from: "gov-airforce-dept", to: "usaf", reason: "Military service organized under the department" },
  { from: "gov-airforce-dept", to: "us-space-force", reason: "Military service organized under the department" },
  { from: "gov-airforce-dept", to: "gov-afwerx", reason: "Department innovation office" },
  { from: "gov-airforce-dept", to: "gov-afmc", reason: "Air Force command" },
  { from: "gov-afmc", to: "gov-afrl", reason: "Research laboratory within Air Force Materiel Command" },
  { from: "gov-afwerx", to: "ref-afwerx-sbir", reason: "SBIR/STTR program reference" },
  { from: "gov-diu", to: "ref-diu-cso", reason: "Commercial Solutions Opening pathway reference" },
  { from: "gov-darpa", to: "ref-darpa-baa", reason: "Broad Agency Announcement reference" },
  { from: "gov-dhs", to: "us-coast-guard", reason: "Armed service within DHS in peacetime" },
] as const;

export const allRelationEdges = [...relationEdges, ...governmentRelationEdges, ...f20RelationEdges, ...xtechKineticReachRelationEdges];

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
  submission: "Submission",
  award: "Prize award",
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
  | "government"
  | "methodology";

export const navItems: Array<{ label: string; href: string; section: WorkspaceSection }> = [
  { label: "Overview", href: "/", section: "overview" },
  { label: "Explore", href: "/atlas", section: "explore" },
  { label: "Programs & opportunities", href: "/programs", section: "programs" },
  { label: "Companies", href: "/companies", section: "companies" },
  { label: "U.S. Government", href: "/government", section: "government" },
  { label: "Awards & contracts", href: "/contracts", section: "contracts" },
  { label: "Briefings", href: "/briefings", section: "briefings" },
  { label: "Watching", href: "/watchlist", section: "watchlist" },
  { label: "Saved atlases", href: "/saved", section: "saved" },
  { label: "Methodology", href: "/methodology", section: "methodology" },
];
