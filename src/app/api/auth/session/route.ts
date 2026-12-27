import { NextResponse } from "next/server";
import { getSessionUser, SESSION_COOKIE, signSessionToken } from "@/lib/auth";
import { appendAuditLog, readPortalDb, writePortalDb } from "@/lib/portal-store";
import { checkRateLimit } from "@/lib/ratelimit";
import { normalizeBdPhone } from "@/lib/validation";

export async function GET() {
  const db = readPortalDb();
  const user = await getSessionUser(db.users);
  return NextResponse.json({
    user,
    demoAccounts: db.users.map((u) => ({
      id: u.id,
      role: u.role,
      phone: u.phone,
      nameBn: u.nameBn,
      nameEn: u.nameEn,
    })),
  });
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  if (!checkRateLimit(`auth:${ip}`, 30, 60_000)) {
    return NextResponse.json({ error: "Too many login attempts" }, { status: 429 });
  }

  let body: { userId?: string; phone?: string; otp?: string };
  try {
    body = (await req.json()) as { userId?: string; phone?: string; otp?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }

  const db = readPortalDb();
  let matchedUser = body.userId ? db.users.find((u) => u.id === body.userId) : undefined;

  if (!matchedUser && body.phone) {
    const normalized = normalizeBdPhone(body.phone);
    if (!normalized) {
      return NextResponse.json({ error: "Invalid Bangladesh mobile number" }, { status: 400 });
    }
    if (body.otp && body.otp !== "123456") {
      return NextResponse.json({ error: "Invalid verification code (preview OTP: 123456)" }, { status: 401 });
    }
    matchedUser = db.users.find((u) => u.phone === normalized);
  }

  if (!matchedUser || matchedUser.status !== "active") {
    return NextResponse.json({ error: "Account not found" }, { status: 404 });
  }

  const token = signSessionToken({
    userId: matchedUser.id,
    role: matchedUser.role,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  });

  appendAuditLog(db, {
    actorUserId: matchedUser.id,
    actorRole: matchedUser.role,
    action: "PORTAL_LOGIN",
    targetId: matchedUser.id,
    details: `Authenticated as ${matchedUser.role}`,
  });
  writePortalDb(db);

  const res = NextResponse.json({ user: matchedUser });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
