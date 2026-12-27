import { NextResponse } from "next/server";
import { getSessionUser, hasRole } from "@/lib/auth";
import { appendAuditLog, readPortalDb, writePortalDb } from "@/lib/portal-store";
import { recalculateGuardComposite } from "@/lib/ranking";

export async function POST(req: Request) {
  const db = readPortalDb();
  const user = await getSessionUser(db.users);
  if (!hasRole(user, ["handler", "admin"]) || !user) {
    return NextResponse.json({ error: "Handler or Admin access required" }, { status: 403 });
  }

  const body = (await req.json()) as { guardId?: string; moduleId?: string };
  const guard = db.guards.find((g) => g.id === body.guardId);
  const mod = db.trainingModules.find((m) => m.id === body.moduleId);
  if (!guard || !mod) {
    return NextResponse.json({ error: "Guard and module required" }, { status: 400 });
  }

  const handler = db.handlers.find((h) => h.userId === user.id) ?? db.handlers[0];
  let enr = db.enrollments.find((e) => e.guardId === guard.id && e.moduleId === mod.id);
  if (!enr) {
    enr = {
      id: `enr-${Date.now()}`,
      guardId: guard.id,
      moduleId: mod.id,
      watchPct: 100,
      checkpointPassed: true,
      quizScore: 100,
      theoryPassedAt: new Date().toISOString().slice(0, 10),
      practicalVerifiedBy: null,
      practicalVerifiedAt: null,
      certificateCode: null,
    };
    db.enrollments.push(enr);
  }

  const numericBadge = guard.badgeCode.replace(/\D/g, "") || "1000";
  const today = new Date().toISOString().slice(0, 10);
  enr.watchPct = 100;
  enr.checkpointPassed = true;
  if (enr.quizScore === null) enr.quizScore = 100;
  if (!enr.theoryPassedAt) enr.theoryPassedAt = today;
  enr.practicalVerifiedBy = handler.id;
  enr.practicalVerifiedAt = today;
  enr.certificateCode = `CERT-${mod.trackCode.replace("-", "")}-${numericBadge}`;
  enr.remedialReason = undefined;

  const next = recalculateGuardComposite({
    reviews: db.reviews.filter((r) => r.guardId === guard.id),
    enrollments: db.enrollments.filter((e) => e.guardId === guard.id),
    attendancePct: guard.attendancePct,
    yearsService: guard.yearsService,
  });
  guard.compositeScore = next.compositeScore;
  guard.rankTier = next.rankTier;

  appendAuditLog(db, {
    actorUserId: user.id,
    actorRole: user.role,
    action: "PRACTICAL_TRAINING_CERTIFIED",
    targetId: enr.certificateCode,
    details: `${guard.badgeCode} certified on ${mod.trackCode} by ${handler.nameEn}`,
  });
  writePortalDb(db);

  return NextResponse.json({ enrollment: enr, compositeScore: guard.compositeScore, rankTier: guard.rankTier });
}
