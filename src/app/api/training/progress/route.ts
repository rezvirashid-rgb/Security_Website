import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { appendAuditLog, readPortalDb, writePortalDb } from "@/lib/portal-store";
import { recalculateGuardComposite } from "@/lib/ranking";

export async function POST(req: Request) {
  const db = readPortalDb();
  const user = await getSessionUser(db.users);

  const body = (await req.json()) as {
    moduleId?: string;
    watchPct?: number;
    checkpointPassed?: boolean;
    quizAnswers?: number[];
  };

  const mod = db.trainingModules.find((m) => m.id === body.moduleId);
  if (!mod) {
    return NextResponse.json({ error: "Training module not found" }, { status: 404 });
  }

  let quizScore: number | null = null;
  let passedTheory = false;
  if (Array.isArray(body.quizAnswers) && body.quizAnswers.length === mod.quiz.length) {
    let correct = 0;
    mod.quiz.forEach((q, idx) => {
      if (body.quizAnswers?.[idx] === q.correctIndex) correct += 1;
    });
    quizScore = Math.round((correct / mod.quiz.length) * 100);
    passedTheory = quizScore >= 80;
  }

  if (!user || user.role !== "guard") {
    return NextResponse.json({
      persisted: false,
      quizScore,
      passedTheory,
    });
  }

  const guard = db.guards.find((g) => g.userId === user.id);
  if (!guard) {
    return NextResponse.json({ error: "Guard profile not found" }, { status: 404 });
  }

  let enr = db.enrollments.find((e) => e.guardId === guard.id && e.moduleId === mod.id);
  if (!enr) {
    enr = {
      id: `enr-${Date.now()}`,
      guardId: guard.id,
      moduleId: mod.id,
      watchPct: 0,
      checkpointPassed: false,
      quizScore: null,
      theoryPassedAt: null,
      practicalVerifiedBy: null,
      practicalVerifiedAt: null,
      certificateCode: null,
    };
    db.enrollments.push(enr);
  }

  if (typeof body.watchPct === "number") {
    enr.watchPct = Math.max(enr.watchPct, Math.min(100, Math.round(body.watchPct)));
  }
  if (body.checkpointPassed) {
    enr.checkpointPassed = true;
  }
  if (quizScore !== null) {
    enr.quizScore = quizScore;
    if (passedTheory) {
      enr.theoryPassedAt = new Date().toISOString().slice(0, 10);
    }
  }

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
    action: "TRAINING_PROGRESS_UPDATED",
    targetId: `${guard.badgeCode}:${mod.trackCode}`,
    details: `watch=${enr.watchPct}%, quiz=${enr.quizScore ?? "n/a"}%`,
  });
  writePortalDb(db);

  return NextResponse.json({
    persisted: true,
    enrollment: enr,
    quizScore,
    passedTheory,
  });
}
