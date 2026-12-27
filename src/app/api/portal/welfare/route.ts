import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { getSessionUser, hasRole } from "@/lib/auth";
import { appendAuditLog, readPortalDb, writePortalDb } from "@/lib/portal-store";
import { clampScore } from "@/lib/validation";

export async function POST(req: Request) {
  const db = readPortalDb();
  const user = await getSessionUser(db.users);
  if (!hasRole(user, ["guard"]) || !user) {
    return NextResponse.json({ error: "Guard login required" }, { status: 403 });
  }

  const guard = db.guards.find((g) => g.userId === user.id);
  if (!guard) {
    return NextResponse.json({ error: "Guard profile missing" }, { status: 404 });
  }

  const body = (await req.json()) as {
    fairnessScore?: number;
    reliefTimelinessScore?: number;
    respectScore?: number;
    comment?: string;
  };

  const fairnessScore = clampScore(body.fairnessScore ?? 5);
  const reliefTimelinessScore = clampScore(body.reliefTimelinessScore ?? 5);
  const respectScore = clampScore(body.respectScore ?? 5);

  const hash = createHash("sha256").update(`${user.id}:${guard.handlerId}`).digest("hex").slice(0, 12);
  db.welfarePulses.unshift({
    id: `wp-${Date.now()}`,
    handlerId: guard.handlerId,
    submittedByGuardHash: hash,
    fairnessScore,
    reliefTimelinessScore,
    respectScore,
    commentBn: (body.comment ?? "").trim(),
    createdAt: new Date().toISOString().slice(0, 10),
  });

  const handler = db.handlers.find((h) => h.id === guard.handlerId);
  if (handler) {
    const pulses = db.welfarePulses.filter((p) => p.handlerId === handler.id);
    const avg =
      pulses.reduce(
        (acc, p) => acc + (p.fairnessScore + p.reliefTimelinessScore + p.respectScore) / 3,
        0,
      ) / pulses.length;
    handler.welfarePulseAvg = Math.round(avg * 10) / 10;
  }

  appendAuditLog(db, {
    actorUserId: "anonymous-guard-pulse",
    actorRole: "guard",
    action: "HANDLER_WELFARE_PULSE",
    targetId: guard.handlerId,
    details: "Anonymous guard welfare pulse recorded.",
  });
  writePortalDb(db);

  return NextResponse.json({ ok: true, welfarePulseAvg: handler?.welfarePulseAvg ?? 5 });
}
