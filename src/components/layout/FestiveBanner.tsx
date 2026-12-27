"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { matchFestival } from "@/data/festivals";
import { localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";

const subscribe = () => () => {};

function getDhakaIsoDate(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === "year")?.value ?? "2026";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const d = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${d}`;
}

/**
 * Date-driven national & festival banner rendered client-side so static
 * prerendering never freezes a stale holiday message.
 */
export function FestiveBanner({ locale, d }: { locale: Locale; d: Dictionary }) {
  const [dismissed, setDismissed] = useState(false);
  const dhakaDate = useSyncExternalStore(subscribe, getDhakaIsoDate, () => null);

  if (!dhakaDate || dismissed) return null;
  const key = matchFestival(dhakaDate);
  if (!key) return null;

  const occasion = d.festive.occasions[key];
  const isSolemn = occasion.tone === "solemn";
  const isEid = occasion.tone === "eid";

  return (
    <aside
      aria-label={occasion.title}
      className={
        isSolemn
          ? "border-b border-ink-300 bg-ink-900 text-white"
          : "border-b border-gold-500/40 bg-brand-900 text-white"
      }
    >
      <Container className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-sm">
        <div className="flex items-start gap-2.5 sm:items-center">
          <Icon
            name={isSolemn ? "calendar" : "sparkles"}
            className={`mt-0.5 size-4 shrink-0 sm:mt-0 ${isSolemn ? "text-ink-300" : "text-gold-400"}`}
          />
          <p className="leading-snug">
            <strong className={isSolemn ? "text-white" : "text-gold-300"}>{occasion.title}:</strong>{" "}
            <span className="text-white/90">{occasion.message}</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          {isEid && (
            <Link
              href={localePath(locale, "/quote")}
              className="rounded-lg bg-gold-500 px-3 py-1.5 text-xs font-bold text-navy-950 transition-colors hover:bg-gold-400"
            >
              {d.festive.ctaEid}
            </Link>
          )}
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label={d.festive.close}
            className="grid size-8 place-items-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white"
          >
            <Icon name="x" className="size-4" />
          </button>
        </div>
      </Container>
    </aside>
  );
}
