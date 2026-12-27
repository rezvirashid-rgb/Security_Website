export type SiteType = "rmg" | "bank" | "corporate" | "residential" | "healthcare" | "education" | "event";
export type ShiftModel = "8h" | "12h";
export type CoverageWindow = "24x7" | "daytime" | "eid-surge";

export interface DeploymentInput {
  siteType: SiteType;
  gates: number;
  floorsOrSize: number;
  shiftModel: ShiftModel;
  coverageWindow: CoverageWindow;
  femaleSearchNeeded: boolean;
  bilingualReception: boolean;
  fireWatchCertified: boolean;
  divisionKey: string;
}

export interface PostBreakdown {
  gateGuards: number;
  patrolGuards: number;
  receptionGuards: number;
  femaleGuards: number;
  reliefGuards: number;
}

export interface DeploymentPlan {
  totalGuards: number;
  shiftsPerDay: number;
  guardsPerShift: number;
  dedicatedSupervisors: number;
  inspectionCadence: "onsite-daily" | "field-4x-week" | "field-2x-week";
  breakdown: PostBreakdown;
  minMonthlyBdt: number;
  maxMonthlyBdt: number;
  shiftAdvisory: "optimal-8h" | "fatigue-caution-12h" | "event-short-term";
  complianceTags: ("female-search" | "fire-watch" | "rmg-audit" | "bilingual-desk" | "eid-surge")[];
}

const metroDivisions = new Set(["dhaka", "chattogram"]);

/**
 * Deterministic security deployment & preliminary budget rules engine.
 * Calculates shift-adjusted guard count, relief buffer, supervisor ratio and BDT estimate band.
 */
export function calculateDeploymentPlan(input: DeploymentInput): DeploymentPlan {
  const gates = Math.max(1, Math.min(20, Math.round(input.gates)));
  const size = Math.max(1, Math.min(50, Math.round(input.floorsOrSize)));

  const gatePosts = gates;
  const patrolPosts =
    input.siteType === "rmg" || input.siteType === "residential"
      ? size >= 4
        ? Math.ceil(size / 4)
        : 1
      : size >= 6
        ? Math.floor(size / 5)
        : 0;

  const receptionPosts =
    input.bilingualReception || input.siteType === "corporate" || input.siteType === "healthcare" ? 1 : 0;

  const needsFemale = input.femaleSearchNeeded || input.siteType === "rmg";
  const femalePosts = needsFemale ? Math.max(1, Math.ceil(gates / 2)) : 0;

  const activePostsPerShift = gatePosts + patrolPosts + receptionPosts + femalePosts;
  const shiftsPerDay =
    input.coverageWindow === "daytime" ? 1 : input.shiftModel === "8h" ? 3 : 2;

  const baseHeadcount = activePostsPerShift * shiftsPerDay;
  const reliefGuards =
    input.coverageWindow === "24x7" ? Math.max(1, Math.ceil(baseHeadcount * 0.14)) : 0;

  const totalGuards = baseHeadcount + reliefGuards;
  const dedicatedSupervisors = totalGuards >= 10 ? Math.max(1, Math.floor(totalGuards / 10)) : 0;

  const inspectionCadence: DeploymentPlan["inspectionCadence"] =
    dedicatedSupervisors > 0 ? "onsite-daily" : input.coverageWindow === "24x7" ? "field-4x-week" : "field-2x-week";

  // Preliminary BDT planning band per guard/month (sample operational baseline)
  const isMetro = metroDivisions.has(input.divisionKey);
  let perGuardMin = isMetro ? 16500 : 14500;
  let perGuardMax = isMetro ? 20500 : 18000;

  if (input.shiftModel === "12h" && input.coverageWindow !== "daytime") {
    perGuardMin += 2500;
    perGuardMax += 3500;
  }
  if (input.bilingualReception) {
    perGuardMin += 1500;
    perGuardMax += 2500;
  }
  if (input.fireWatchCertified || input.siteType === "rmg") {
    perGuardMin += 1000;
    perGuardMax += 1500;
  }

  const multiplier = input.coverageWindow === "eid-surge" ? 0.5 : 1;
  const minMonthlyBdt = Math.round((totalGuards * perGuardMin * multiplier) / 500) * 500;
  const maxMonthlyBdt = Math.round((totalGuards * perGuardMax * multiplier) / 500) * 500;

  const shiftAdvisory: DeploymentPlan["shiftAdvisory"] =
    input.siteType === "event"
      ? "event-short-term"
      : input.shiftModel === "12h" && input.coverageWindow === "24x7"
        ? "fatigue-caution-12h"
        : "optimal-8h";

  const complianceTags: DeploymentPlan["complianceTags"] = [];
  if (needsFemale) complianceTags.push("female-search");
  if (input.fireWatchCertified || input.siteType === "rmg") complianceTags.push("fire-watch");
  if (input.siteType === "rmg") complianceTags.push("rmg-audit");
  if (input.bilingualReception) complianceTags.push("bilingual-desk");
  if (input.coverageWindow === "eid-surge") complianceTags.push("eid-surge");

  return {
    totalGuards,
    shiftsPerDay,
    guardsPerShift: activePostsPerShift,
    dedicatedSupervisors,
    inspectionCadence,
    breakdown: {
      gateGuards: gatePosts * shiftsPerDay,
      patrolGuards: patrolPosts * shiftsPerDay,
      receptionGuards: receptionPosts * shiftsPerDay,
      femaleGuards: femalePosts * shiftsPerDay,
      reliefGuards,
    },
    minMonthlyBdt,
    maxMonthlyBdt,
    shiftAdvisory,
    complianceTags,
  };
}

export type RiskAnswer = "yes" | "partial" | "no";

export const RISK_QUESTIONS = [
  { id: "q1", category: "perimeter" },
  { id: "q2", category: "perimeter" },
  { id: "q3", category: "access" },
  { id: "q4", category: "access" },
  { id: "q5", category: "access" },
  { id: "q6", category: "fireEmergency" },
  { id: "q7", category: "fireEmergency" },
  { id: "q8", category: "continuity" },
  { id: "q9", category: "continuity" },
  { id: "q10", category: "continuity" },
] as const;

export type RiskQuestionId = (typeof RISK_QUESTIONS)[number]["id"];
export type RiskCategory = (typeof RISK_QUESTIONS)[number]["category"];

export interface RiskAuditResult {
  score: number;
  grade: "strong" | "moderate" | "critical";
  categories: Record<RiskCategory, number>;
  flaggedIds: RiskQuestionId[];
}

export function calculateRiskAudit(answers: Record<RiskQuestionId, RiskAnswer>): RiskAuditResult {
  const points: Record<RiskAnswer, number> = { yes: 10, partial: 5, no: 0 };
  const catTotals: Record<RiskCategory, { earned: number; max: number }> = {
    perimeter: { earned: 0, max: 0 },
    access: { earned: 0, max: 0 },
    fireEmergency: { earned: 0, max: 0 },
    continuity: { earned: 0, max: 0 },
  };

  let total = 0;
  const flaggedIds: RiskQuestionId[] = [];

  for (const q of RISK_QUESTIONS) {
    const ans = answers[q.id] ?? "no";
    const earned = points[ans];
    total += earned;
    catTotals[q.category].earned += earned;
    catTotals[q.category].max += 10;
    if (ans !== "yes") flaggedIds.push(q.id);
  }

  const categories: Record<RiskCategory, number> = {
    perimeter: Math.round((catTotals.perimeter.earned / catTotals.perimeter.max) * 100),
    access: Math.round((catTotals.access.earned / catTotals.access.max) * 100),
    fireEmergency: Math.round((catTotals.fireEmergency.earned / catTotals.fireEmergency.max) * 100),
    continuity: Math.round((catTotals.continuity.earned / catTotals.continuity.max) * 100),
  };

  const grade: RiskAuditResult["grade"] = total >= 75 ? "strong" : total >= 45 ? "moderate" : "critical";
  return { score: total, grade, categories, flaggedIds };
}
