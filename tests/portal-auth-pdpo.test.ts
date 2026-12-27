import assert from "node:assert/strict";
import test from "node:test";
import { initialPortalSeed } from "../src/data/portal-seed.ts";
import { signSessionToken, verifySessionToken } from "../src/lib/auth-token.ts";
import { projectGuardForRole } from "../src/lib/pdpo.ts";
import { calculateWeightedRubricScore, recalculateGuardComposite } from "../src/lib/ranking.ts";
import { normalizeBdPhone } from "../src/lib/validation.ts";

test("HMAC session token verifies cleanly and rejects tampering or expiry", () => {
  const valid = signSessionToken({ userId: "u-guard-1", role: "guard", exp: Date.now() + 60_000 });
  const parsed = verifySessionToken(valid);
  assert.equal(parsed?.userId, "u-guard-1");
  assert.equal(parsed?.role, "guard");

  const tampered = valid.slice(0, -3) + "xyz";
  assert.equal(verifySessionToken(tampered), null);

  const expired = signSessionToken({ userId: "u-guard-1", role: "guard", exp: Date.now() - 1000 });
  assert.equal(verifySessionToken(expired), null);
});

test("PDPO projection strips internal NID metadata for non-admin roles", () => {
  const guard = initialPortalSeed.guards[0];
  const clientView = projectGuardForRole(guard, "client");
  const publicView = projectGuardForRole(guard, "public");
  const adminView = projectGuardForRole(guard, "admin");

  assert.equal(clientView.vetting.nidVerified, true);
  assert.equal(clientView.vetting.internalNidLast4Masked, undefined);
  assert.equal(publicView.vetting.internalNidLast4Masked, undefined);
  assert.equal(adminView.vetting.internalNidLast4Masked, "****4821");
});

test("BD mobile number normalizer accepts +880, 880, and 01X formats", () => {
  assert.equal(normalizeBdPhone("+880 1711-000101"), "01711000101");
  assert.equal(normalizeBdPhone("8801811000202"), "01811000202");
  assert.equal(normalizeBdPhone("01911000303"), "01911000303");
  assert.equal(normalizeBdPhone("01211000303"), null);
  assert.equal(normalizeBdPhone("12345"), null);
});

test("Weighted rubric and composite guard ranking calculate accurately", () => {
  const weighted = calculateWeightedRubricScore({
    punctuality: 5,
    turnout: 4,
    protocol: 5,
    conduct: 4,
    incidentReadiness: 4,
  });
  // 5*0.25 + 4*0.20 + 5*0.25 + 4*0.15 + 4*0.15 = 1.25 + 0.8 + 1.25 + 0.6 + 0.6 = 4.5
  assert.equal(weighted, 4.5);

  const guard = initialPortalSeed.guards[0];
  const reviews = initialPortalSeed.reviews.filter((r) => r.guardId === guard.id);
  const enrollments = initialPortalSeed.enrollments.filter((e) => e.guardId === guard.id);
  const res = recalculateGuardComposite({
    reviews,
    enrollments,
    attendancePct: guard.attendancePct,
    yearsService: guard.yearsService,
  });
  assert.ok(res.compositeScore >= 4.7);
  assert.equal(res.rankTier, "platinum");
});
