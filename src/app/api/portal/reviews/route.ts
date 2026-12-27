import { NextResponse } from "next/server";
import { getSessionUser, hasRole } from "@/lib/auth";
import { appendAuditLog, readPortalDb, writePortalDb } from "@/lib/portal-store";
import { calculateWeightedRubricScore, recalculateGuardComposite } from "@/lib/ranking";
import { clampScore } from "@/lib/validation";

function refreshGuardScore(db: ReturnType<typeof readPortalDb>, guardId: string) {
  const guard = db.guards.find((g) => g.id === guardId);
  if (!guard) return;
  const reviews = db.reviews.filter((r) => r.guardId === guardId);
  const enrollments = db.enrollments.filter((e) => e.guardId === guardId);
  const next = recalculateGuardComposite({
    reviews,
    enrollments,
    attendancePct: guard.attendancePct,
    yearsService: guard.yearsService,
  });
  guard.compositeScore = next.compositeScore;
  guard.rankTier = next.rankTier;
}

export async function POST(req: Request) {
  const db = readPortalDb();
  const user = await getSessionUser(db.users);
  if (!hasRole(user, ["client", "handler", "admin"]) || !user) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await req.json()) as {
    deploymentId?: string;
    scores?: Record<string, number>;
    comment?: string;
    wouldRehire?: boolean;
  };

  const deployment = db.deployments.find((d) => d.id === body.deploymentId);
  if (!deployment) {
    return NextResponse.json({ error: "Deployment not found" }, { status: 400 });
  }

  const scores = {
    punctuality: clampScore(body.scores?.punctuality ?? 4),
    turnout: clampScore(body.scores?.turnout ?? 4),
    protocol: clampScore(body.scores?.protocol ?? 4),
    conduct: clampScore(body.scores?.conduct ?? 4),
    incidentReadiness: clampScore(body.scores?.incidentReadiness ?? 4),
  };

  const weightedScore = calculateWeightedRubricScore(scores);
  const comment = (body.comment ?? "").trim() || "Verified performance review submitted.";
  const reviewerRole = user.role === "client" ? "client" : "handler";

  const review = {
    id: `rev-${Date.now()}`,
    guardId: deployment.guardId,
    deploymentId: deployment.id,
    reviewerUserId: user.id,
    reviewerRole: reviewerRole as "client" | "handler",
    companyLabelBn:
      reviewerRole === "client" ? deployment.companyLabelBn : "হ্যান্ডলার ফিল্ড মূল্যায়ন",
    companyLabelEn:
      reviewerRole === "client" ? deployment.companyLabelEn : "Handler Field Evaluation",
    scores,
    weightedScore,
    commentBn: comment,
    commentEn: comment,
    wouldRehire: body.wouldRehire !== false,
    moderationStatus: reviewerRole === "handler" ? ("approved" as const) : ("approved" as const),
    appealStatus: "none" as const,
    createdAt: new Date().toISOString().slice(0, 10),
  };

  db.reviews.unshift(review);
  refreshGuardScore(db, deployment.guardId);

  // Auto-assign remedial module if protocol or conduct score dips below 3.5
  if (scores.protocol < 3.5 || scores.conduct < 3.5) {
    const targetModId = scores.protocol < 3.5 ? "mod-2" : "mod-5";
    const exists = db.enrollments.some(
      (e) => e.guardId === deployment.guardId && e.moduleId === targetModId && !e.certificateCode,
    );
    if (!exists) {
      db.enrollments.push({
        id: `enr-${Date.now()}`,
        guardId: deployment.guardId,
        moduleId: targetModId,
        watchPct: 0,
        checkpointPassed: false,
        quizScore: null,
        theoryPassedAt: null,
        practicalVerifiedBy: null,
        practicalVerifiedAt: null,
        certificateCode: null,
        remedialReason: "Auto-assigned refresher based on recent company review score.",
      });
    }
  }

  appendAuditLog(db, {
    actorUserId: user.id,
    actorRole: user.role,
    action: "REVIEW_SUBMITTED",
    targetId: deployment.guardId,
    details: `${reviewerRole} review score ${weightedScore}`,
  });
  writePortalDb(db);

  return NextResponse.json({ review });
}

export async function PATCH(req: Request) {
  const db = readPortalDb();
  const user = await getSessionUser(db.users);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as {
    reviewId?: string;
    action?: "appeal" | "approve" | "flag" | "resolve-appeal";
    appealReason?: string;
  };

  const review = db.reviews.find((r) => r.id === body.reviewId);
  if (!review) {
    return NextResponse.json({ error: "Review not found" }, { status: 404 });
  }

  if (body.action === "appeal") {
    if (user.role !== "guard") {
      return NextResponse.json({ error: "Only the guard can submit an appeal" }, { status: 403 });
    }
    const guard = db.guards.find((g) => g.userId === user.id);
    if (!guard || guard.id !== review.guardId) {
      return NextResponse.json({ error: "Forbidden: not your review" }, { status: 403 });
    }
    review.appealStatus = "submitted";
    review.appealReason = (body.appealReason ?? "").trim() || "Requested Operations review.";
    appendAuditLog(db, {
      actorUserId: user.id,
      actorRole: user.role,
      action: "FAIRNESS_APPEAL_SUBMITTED",
      targetId: review.id,
      details: review.appealReason,
    });
  } else {
    if (user.role !== "admin") {
      return NextResponse.json({ error: "Admin moderation required" }, { status: 403 });
    }
    if (body.action === "approve") review.moderationStatus = "approved";
    if (body.action === "flag") review.moderationStatus = "flagged";
    if (body.action === "resolve-appeal") {
      review.appealStatus = "resolved-adjusted";
      review.moderationStatus = "flagged";
    }
    refreshGuardScore(db, review.guardId);
    appendAuditLog(db, {
      actorUserId: user.id,
      actorRole: user.role,
      action: `REVIEW_${(body.action ?? "UPDATED").toUpperCase()}`,
      targetId: review.id,
      details: `Moderation=${review.moderationStatus}, Appeal=${review.appealStatus}`,
    });
  }

  writePortalDb(db);
  return NextResponse.json({ review });
}
