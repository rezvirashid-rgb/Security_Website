import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "./auth-token";
import type { PortalUser } from "./portal-types";

export { SESSION_COOKIE, signSessionToken, verifySessionToken, hasRole, type SessionPayload } from "./auth-token";

export async function getSessionUser(users: PortalUser[]): Promise<PortalUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  const session = verifySessionToken(token);
  if (!session) return null;
  return users.find((u) => u.id === session.userId && u.status === "active") ?? null;
}
