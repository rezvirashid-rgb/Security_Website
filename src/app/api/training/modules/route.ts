import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { projectGuardForRole } from "@/lib/pdpo";
import { readPortalDb } from "@/lib/portal-store";

export async function GET() {
  const db = readPortalDb();
  const user = await getSessionUser(db.users);
  const ownGuard = user?.role === "guard" ? db.guards.find((g) => g.userId === user.id) : null;

  return NextResponse.json({
    user,
    modules: db.trainingModules,
    enrollments:
      user?.role === "handler" || user?.role === "admin"
        ? db.enrollments
        : ownGuard
          ? db.enrollments.filter((e) => e.guardId === ownGuard.id)
          : [],
    guards:
      user?.role === "handler" || user?.role === "admin"
        ? db.guards.map((g) => projectGuardForRole(g, user.role))
        : ownGuard
          ? [projectGuardForRole(ownGuard, user?.role ?? "public")]
          : [],
  });
}
