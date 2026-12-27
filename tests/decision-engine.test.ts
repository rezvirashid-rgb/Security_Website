import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateDeploymentPlan,
  calculateRiskAudit,
  type RiskAnswer,
  type RiskQuestionId,
} from "../src/lib/decision-engine.ts";

test("RMG 24x7 8h plan enforces female search, fire watch, and relief guards", () => {
  const plan = calculateDeploymentPlan({
    siteType: "rmg",
    gates: 2,
    floorsOrSize: 4,
    shiftModel: "8h",
    coverageWindow: "24x7",
    femaleSearchNeeded: false,
    bilingualReception: false,
    fireWatchCertified: false,
    divisionKey: "dhaka",
  });

  assert.equal(plan.shiftsPerDay, 3);
  assert.ok(plan.breakdown.femaleGuards > 0);
  assert.ok(plan.breakdown.reliefGuards > 0);
  assert.equal(plan.shiftAdvisory, "optimal-8h");
  assert.ok(plan.complianceTags.includes("rmg-audit"));
  assert.ok(plan.complianceTags.includes("female-search"));
  assert.ok(plan.complianceTags.includes("fire-watch"));
  assert.ok(plan.dedicatedSupervisors >= 1);
});

test("12h 24x7 plan flags fatigue caution advisory and uses 2 shifts/day", () => {
  const plan = calculateDeploymentPlan({
    siteType: "bank",
    gates: 1,
    floorsOrSize: 2,
    shiftModel: "12h",
    coverageWindow: "24x7",
    femaleSearchNeeded: false,
    bilingualReception: false,
    fireWatchCertified: true,
    divisionKey: "rajshahi",
  });

  assert.equal(plan.shiftsPerDay, 2);
  assert.equal(plan.shiftAdvisory, "fatigue-caution-12h");
  assert.ok(plan.minMonthlyBdt < plan.maxMonthlyBdt);
});

test("Daytime corporate plan includes reception guard and 1 shift/day", () => {
  const plan = calculateDeploymentPlan({
    siteType: "corporate",
    gates: 1,
    floorsOrSize: 3,
    shiftModel: "8h",
    coverageWindow: "daytime",
    femaleSearchNeeded: false,
    bilingualReception: true,
    fireWatchCertified: false,
    divisionKey: "dhaka",
  });

  assert.equal(plan.shiftsPerDay, 1);
  assert.equal(plan.breakdown.receptionGuards, 1);
  assert.equal(plan.breakdown.reliefGuards, 0);
  assert.ok(plan.complianceTags.includes("bilingual-desk"));
});

test("Risk audit scores all-yes as 100 strong and all-no as 0 critical", () => {
  const allYes = Object.fromEntries(
    Array.from({ length: 10 }, (_, i) => [`q${i + 1}`, "yes"]),
  ) as Record<RiskQuestionId, RiskAnswer>;
  const strong = calculateRiskAudit(allYes);
  assert.equal(strong.score, 100);
  assert.equal(strong.grade, "strong");
  assert.equal(strong.flaggedIds.length, 0);

  const allNo = Object.fromEntries(
    Array.from({ length: 10 }, (_, i) => [`q${i + 1}`, "no"]),
  ) as Record<RiskQuestionId, RiskAnswer>;
  const critical = calculateRiskAudit(allNo);
  assert.equal(critical.score, 0);
  assert.equal(critical.grade, "critical");
  assert.equal(critical.flaggedIds.length, 10);
});
