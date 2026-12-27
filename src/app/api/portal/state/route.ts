import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { projectGuardForRole } from "@/lib/pdpo";
import { readPortalDb } from "@/lib/portal-store";

export async function GET() {
  const db = readPortalDb();
  const user = await getSessionUser(db.users);
  if (!user) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
  }

  return NextResponse.json({
    authenticated: true,
    user,
    guards: db.guards.map((g) => projectGuardForRole(g, user.role)),
    handlers: db.handlers,
    sites: db.sites,
    deployments: db.deployments,
    reviews:
      user.role === "admin"
        ? db.reviews
        : db.reviews.filter((r) => r.moderationStatus === "approved" || r.reviewerUserId === user.id || user.role === "guard"),
    inspections: db.inspections,
    enrollments: db.enrollments,
    trainingModules: db.trainingModules,
    auditLogs: user.role === "admin" ? db.auditLogs.slice(0, 30) : [],
  });
}
