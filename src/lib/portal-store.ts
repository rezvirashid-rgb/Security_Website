import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { initialPortalSeed } from "@/data/portal-seed";
import type { PortalDatabase, UserRole } from "./portal-types";

const DB_PATH = path.join(process.cwd(), "data", "portal-db.json");

function cloneSeed(): PortalDatabase {
  return JSON.parse(JSON.stringify(initialPortalSeed)) as PortalDatabase;
}

export function readPortalDb(): PortalDatabase {
  try {
    if (!existsSync(DB_PATH)) {
      mkdirSync(path.dirname(DB_PATH), { recursive: true });
      const seeded = cloneSeed();
      writeFileSync(DB_PATH, JSON.stringify(seeded, null, 2), "utf8");
      return seeded;
    }
    const raw = readFileSync(DB_PATH, "utf8");
    return JSON.parse(raw) as PortalDatabase;
  } catch {
    return cloneSeed();
  }
}

export function writePortalDb(nextDb: PortalDatabase): void {
  mkdirSync(path.dirname(DB_PATH), { recursive: true });
  writeFileSync(DB_PATH, JSON.stringify(nextDb, null, 2), "utf8");
}

export function appendAuditLog(
  db: PortalDatabase,
  params: { actorUserId: string; actorRole: UserRole; action: string; targetId: string; details: string },
): void {
  db.auditLogs.unshift({
    id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    actorUserId: params.actorUserId,
    actorRole: params.actorRole,
    action: params.action,
    targetId: params.targetId,
    details: params.details,
    createdAt: new Date().toISOString(),
  });
  if (db.auditLogs.length > 200) db.auditLogs.length = 200;
}
