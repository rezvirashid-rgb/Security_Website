import { createHmac, timingSafeEqual } from "node:crypto";
import type { PortalUser, UserRole } from "./portal-types.ts";

export const SESSION_COOKIE = "urri_portal_session";

function getSecret(): string {
  return process.env.PORTAL_SESSION_SECRET ?? "urri-local-dev-preview-secret-change-in-prod";
}

export interface SessionPayload {
  userId: string;
  role: UserRole;
  exp: number;
}

export function signSessionToken(payload: SessionPayload): string {
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = createHmac("sha256", getSecret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token || !token.includes(".")) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;

  const expected = createHmac("sha256", getSecret()).update(body).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionPayload;
    if (!parsed.userId || !parsed.role || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function hasRole(user: PortalUser | null, allowed: UserRole[]): boolean {
  return Boolean(user && allowed.includes(user.role));
}
