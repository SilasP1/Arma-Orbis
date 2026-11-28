import seed from "@/data/xtech-kinetic-reach-2026.json";
import type { DemoEntity } from "@/lib/demo";

const competitionSource = seed.sources[0];
const resultsSource = seed.sources[1];
const competitionId = seed.id;

const competition: DemoEntity = {
  id: competitionId,
  title: seed.title,
  kind: "program",
  summary: `U.S. Army FUZE xTech prize competition for agile sustainment technologies. Finals and cash-prize selection concluded ${seed.phase2Completed}; the competition page also lists a separate follow-on SBIR proposal window through ${seed.followOnWindow.end}.`,
  synthetic: false,
  dataset: "public_reference",
  aliases: ["Kinetic Reach", "xTech Kinetic Reach", "xTech|Kinetic Reach 2026"],
  date: seed.phase2Completed,
  datePrecision: "day",
  dateNote: "Winner announcement date published by Army xTech.",
  location: seed.location,
  recordType: "xTech prize competition",
  recordStatus: seed.status,
  categoryIds: ["pathway-prize-competition", "pathway-xtech"],
  jurisdiction: "US",
  sourceUrl: competitionSource.url,
  sourceLabel: competitionSource.label,
  parentIds: ["ref-army-xtech", "gov-army-service"],
};

const followOnOpportunity: DemoEntity = {
  id: "xtech-kinetic-reach-sbir-window-2026",
  title: "Kinetic Reach · Direct to Phase II SBIR proposal window",
  kind: "opportunity",
  summary: "A separate follow-on proposal opportunity listed for selectees from the competition. The published opportunity says up to 15 selectees and up to $10 million in SBIR contracts; eligibility to submit does not guarantee selection or award.",
  synthetic: false,
  dataset: "public_reference",
  date: seed.followOnWindow.end,
  datePrecision: "day",
  dateNote: "Published close date for the proposal submission window.",
  recordType: "Direct to Phase II SBIR proposal window",
  recordStatus: "Follow-on opportunity · not an award",
  amount: seed.followOnWindow.amount,
  categoryIds: ["pathway-sbir-sttr", "pathway-xtech"],
  jurisdiction: "US",
  sourceUrl: competitionSource.url,
  sourceLabel: competitionSource.label,
  parentIds: [competitionId, "ref-sbir-sttr"],
};

const companyEntities: DemoEntity[] = seed.participants.map((participant) => ({
  id: participant.companyId,
  title: participant.company,
  kind: "company",
  summary: `Company publicly named as a ${participant.outcome.toLowerCase()} in the U.S. Army xTech|Kinetic Reach competition. This profile records only the competition participation disclosed by Army xTech.`,
  synthetic: false,
  dataset: "public_reference",
  aliases: [participant.company.replace(/, Inc\.?|, LLC| Inc\./, "")],
  categoryIds: ["company-other"],
  jurisdiction: "US",
  sourceUrl: competitionSource.url,
  sourceLabel: competitionSource.label,
  externalUrl: participant.companyWebsite,
  parentIds: [competitionId],
}));

const submissionEntities: DemoEntity[] = seed.participants.map((participant) => ({
  id: participant.submissionId,
  title: participant.submission,
  kind: "submission",
  summary: `${participant.company}'s solution title as published on the Army xTech competition page. Listed topic: ${participant.topic}. The public record identifies this company as a ${participant.outcome.toLowerCase()}; no unpublished application material is represented.`,
  synthetic: false,
  dataset: "public_reference",
  date: seed.applicationWindow.end,
  datePrecision: "day",
  dateNote: "Competition application window close date; no individual submission timestamp is published.",
  recordType: "xTech competition submission",
  recordStatus: participant.outcome,
  categoryIds: ["pathway-xtech"],
  jurisdiction: "US",
  sourceUrl: competitionSource.url,
  sourceLabel: competitionSource.label,
  parentIds: [competitionId, participant.companyId],
}));

const awardEntities: DemoEntity[] = seed.participants.filter((participant) => participant.winner).map((participant) => ({
  id: `xtech-award-${participant.companyId.replace("xtech-company-", "")}`,
  title: `xTech|Kinetic Reach cash prize · ${participant.company}`,
  kind: "award",
  summary: `The U.S. Army reported a $150,000 innovation award to ${participant.company} for its Kinetic Reach competition performance. This is a competition prize, not a procurement contract.`,
  synthetic: false,
  dataset: "public_reference",
  date: seed.phase2Completed,
  datePrecision: "day",
  dateNote: "Army reports the winners and award amounts in its November 21, 2026 results story; the event concluded November 20.",
  amount: "$150,000",
  recordType: "xTech cash prize",
  recordStatus: "Awarded · competition prize",
  categoryIds: ["record-prize-award"],
  jurisdiction: "US",
  sourceUrl: resultsSource.url,
  sourceLabel: resultsSource.label,
  parentIds: [competitionId, participant.companyId, participant.submissionId],
}));

export const xtechKineticReachEntities: DemoEntity[] = [
  competition,
  followOnOpportunity,
  ...companyEntities,
  ...submissionEntities,
  ...awardEntities,
];

export const xtechKineticReachRelationEdges = seed.participants.flatMap((participant) => [
  {
    from: competitionId,
    to: participant.submissionId,
    reason: `${participant.outcome} · ${participant.topic}`,
  },
  {
    from: participant.companyId,
    to: participant.submissionId,
    reason: "Submission title and competition outcome published by Army xTech",
  },
  ...(participant.winner ? [{
    from: participant.submissionId,
    to: `xtech-award-${participant.companyId.replace("xtech-company-", "")}`,
    reason: "Winner of a $150,000 competition cash prize",
  }] : []),
]);

export const xtechKineticReachDisclosureLimit = seed.disclosureLimit;
export const xtechKineticReachSources = seed.sources;
