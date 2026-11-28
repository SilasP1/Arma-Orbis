import type { DemoEntity, WorkspaceSection } from "@/lib/demo";

export type CatalogCategory = { id: string; label: string; family: "pathway" | "company_role" | "record_type" | "government_org" };

export const catalogCategories: CatalogCategory[] = [
  { id: "pathway-sbir-sttr", label: "SBIR / STTR", family: "pathway" },
  { id: "pathway-xtech", label: "Army xTech", family: "pathway" },
  { id: "pathway-prize-competition", label: "Prize competition", family: "pathway" },
  { id: "pathway-service-program", label: "Service innovation program", family: "pathway" },
  { id: "pathway-commercial-solutions", label: "Commercial Solutions Opening (CSO)", family: "pathway" },
  { id: "pathway-baa", label: "Broad Agency Announcement (BAA)", family: "pathway" },
  { id: "pathway-r-and-d", label: "Research and development", family: "pathway" },
  { id: "pathway-platform-development", label: "Platform development", family: "pathway" },
  { id: "pathway-synthetic", label: "Synthetic demo program", family: "pathway" },
  { id: "pathway-ota-prototype", label: "Other Transaction (prototype) pathway", family: "pathway" },
  { id: "pathway-grant", label: "Grant / cooperative agreement", family: "pathway" },
  { id: "pathway-sbir-phase3", label: "SBIR/STTR Phase III transition", family: "pathway" },
  { id: "company-prime", label: "Program prime / developer", family: "company_role" },
  { id: "company-contractor", label: "Contractor / bidder", family: "company_role" },
  { id: "company-supplier", label: "Supplier", family: "company_role" },
  { id: "company-subcontractor", label: "Verified subcontractor", family: "company_role" },
  { id: "company-startup", label: "Startup (synthetic fixture)", family: "company_role" },
  { id: "company-integrator", label: "Systems integrator (synthetic fixture)", family: "company_role" },
  { id: "company-other", label: "Other / role not categorized", family: "company_role" },
  { id: "record-proposal", label: "Proposal", family: "record_type" },
  { id: "record-competition", label: "Competition", family: "record_type" },
  { id: "record-notification", label: "Notification", family: "record_type" },
  { id: "record-agreement", label: "Agreement", family: "record_type" },
  { id: "record-contract_award", label: "Contract award", family: "record_type" },
  { id: "record-solicitation", label: "Solicitation", family: "record_type" },
  { id: "record-task_order", label: "Task order", family: "record_type" },
  { id: "record-delivery_order", label: "Delivery order", family: "record_type" },
  { id: "record-idiq", label: "IDIQ contract vehicle", family: "record_type" },
  { id: "record-ota_prototype_agreement", label: "OTA prototype agreement", family: "record_type" },
  { id: "record-grant", label: "Grant", family: "record_type" },
  { id: "record-cooperative_agreement", label: "Cooperative agreement", family: "record_type" },
  { id: "record-prize-award", label: "Competition cash prize", family: "record_type" },
  { id: "record-xtech-submission", label: "xTech submission", family: "record_type" },
  { id: "record-sbir_phase_i", label: "SBIR/STTR Phase I award", family: "record_type" },
  { id: "record-sbir_phase_ii", label: "SBIR/STTR Phase II award", family: "record_type" },
  { id: "record-sbir_phase_iii", label: "SBIR/STTR Phase III award", family: "record_type" },
  { id: "record-other", label: "Other procurement record", family: "record_type" },
  { id: "gov-federal-government", label: "Federal government", family: "government_org" },
  { id: "gov-branch", label: "Federal branch", family: "government_org" },
  { id: "gov-department", label: "Cabinet department", family: "government_org" },
  { id: "gov-military-department", label: "Military department", family: "government_org" },
  { id: "gov-military-service", label: "Military service", family: "government_org" },
  { id: "gov-military-command", label: "Military command", family: "government_org" },
  { id: "gov-defense-agency", label: "Defense agency", family: "government_org" },
  { id: "gov-innovation-office", label: "Innovation office", family: "government_org" },
  { id: "gov-research-office", label: "Research office", family: "government_org" },
  { id: "gov-laboratory", label: "Government research laboratory", family: "government_org" },
  { id: "gov-legislative-agency", label: "Legislative branch agency", family: "government_org" },
  { id: "gov-dhs-component", label: "DHS component", family: "government_org" },
];

const categoryById = new Map(catalogCategories.map((category) => [category.id, category]));

export function categoryForId(id: string, entity?: DemoEntity): CatalogCategory {
  return categoryById.get(id) ?? {
    id,
    label: id.startsWith("record-") ? entity?.recordType?.replaceAll("_", " ") ?? id.slice("record-".length).replaceAll(/[_-]/g, " ") : id,
    family: id.startsWith("record-") ? "record_type" : id.startsWith("gov-") ? "government_org" : "pathway",
  };
}

export function categoriesForEntity(entity: DemoEntity) {
  return (entity.categoryIds ?? []).map((id) => categoryForId(id, entity));
}

export function categoryOptionsForSection(section: WorkspaceSection, entities: DemoEntity[]) {
  const family = section === "companies" ? "company_role" : section === "contracts" ? "record_type" : section === "government" ? "government_org" : "pathway";
  const fixed = catalogCategories.filter((category) => category.family === family);
  const fixedIds = new Set(fixed.map((category) => category.id));
  const discovered = [...new Set(entities.flatMap((entity) => entity.categoryIds ?? []))]
    .filter((id) => !fixedIds.has(id))
    .map((id) => categoryForId(id))
    .filter((category) => category.family === family);
  return [...fixed, ...discovered].sort((a, b) => a.label.localeCompare(b.label));
}
