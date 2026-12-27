import { NextResponse } from "next/server";
import { appendAuditLog, readPortalDb, writePortalDb } from "@/lib/portal-store";
import { checkRateLimit } from "@/lib/ratelimit";
import { normalizeBdPhone } from "@/lib/validation";

const VALID_TYPES = new Set(["quote", "contact", "guard-application"]);

export async function POST(req: Request, context: { params: Promise<{ type: string }> }) {
  const { type } = await context.params;
  if (!VALID_TYPES.has(type)) {
    return NextResponse.json({ error: "Unknown form type" }, { status: 404 });
  }

  const ip = req.headers.get("x-forwarded-for") ?? "local";
  if (!checkRateLimit(`form:${type}:${ip}`, 20, 60_000)) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // Honeypot field check
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true, referenceId: "IGNORED" });
  }

  const mobile = normalizeBdPhone(String(body.mobile ?? ""));
  if (!mobile) {
    return NextResponse.json({ error: "Valid Bangladesh mobile number required" }, { status: 400 });
  }

  const prefix = type === "quote" ? "QTE" : type === "guard-application" ? "GRD" : "CNT";
  const referenceId = `${prefix}-${Math.floor(100000 + Math.random() * 900000)}`;

  const db = readPortalDb();
  appendAuditLog(db, {
    actorUserId: "public-visitor",
    actorRole: "client",
    action: `FORM_${type.toUpperCase()}`,
    targetId: referenceId,
    details: `Submitted form (${type}) for mobile ending ${mobile.slice(-4)}`,
  });
  writePortalDb(db);

  return NextResponse.json({ ok: true, referenceId });
}
