import { NextResponse } from "next/server";
import { getSessionUser, hasRole } from "@/lib/auth";
import { appendAuditLog, readPortalDb, writePortalDb } from "@/lib/portal-store";

export async function POST(req: Request) {
  const db = readPortalDb();
  const user = await getSessionUser(db.users);
  if (!hasRole(user, ["handler", "admin"]) || !user) {
    return NextResponse.json({ error: "Forbidden: Handler or Admin access required" }, { status: 403 });
  }

  const body = (await req.json()) as {
    siteId?: string;
    guardId?: string;
    shiftPeriod?: "day" | "night";
    checkInMethod?: "gps-qr" | "nfc-tag";
    turnoutOk?: boolean;
    logbookSigned?: boolean;
    notes?: string;
  };

  const site = db.sites.find((s) => s.id === body.siteId);
  const guard = db.guards.find((g) => g.id === body.guardId);
  if (!site || !guard) {
    return NextResponse.json({ error: "Valid site and guard are required" }, { status: 400 });
  }

  const handler = db.handlers.find((h) => h.userId === user.id) ?? db.handlers[0];
  const noteText = (body.notes ?? "").trim() || "Routine field check completed.";

  const entry = {
    id: `ins-${Date.now()}`,
    siteId: site.id,
    handlerId: handler.id,
    guardId: guard.id,
    shiftPeriod: body.shiftPeriod === "night" ? ("night" as const) : ("day" as const),
    checkInMethod: body.checkInMethod === "nfc-tag" ? ("nfc-tag" as const) : ("gps-qr" as const),
    turnoutOk: Boolean(body.turnoutOk),
    logbookSigned: Boolean(body.logbookSigned),
    notesBn: noteText,
    notesEn: noteText,
    createdAt: new Date().toISOString(),
  };

  db.inspections.unshift(entry);
  appendAuditLog(db, {
    actorUserId: user.id,
    actorRole: user.role,
    action: "FIELD_INSPECTION_LOGGED",
    targetId: guard.badgeCode,
    details: `${entry.shiftPeriod} inspection at ${site.orgNameEn} (${entry.checkInMethod})`,
  });
  writePortalDb(db);

  return NextResponse.json({ inspection: entry });
}
