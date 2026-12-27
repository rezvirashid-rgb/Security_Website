export const BD_MOBILE_REGEX = /^(?:\+?88)?01[3-9]\d{8}$/;

export function normalizeBdPhone(raw: string): string | null {
  const cleaned = raw.replace(/[\s-]/g, "");
  if (!BD_MOBILE_REGEX.test(cleaned)) return null;
  if (cleaned.startsWith("+88")) return cleaned.slice(3);
  if (cleaned.startsWith("88")) return cleaned.slice(2);
  return cleaned;
}

export function clampScore(val: unknown, min = 1, max = 5): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, Math.round(n * 2) / 2));
}
