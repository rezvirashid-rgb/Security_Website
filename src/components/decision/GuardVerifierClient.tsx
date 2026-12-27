"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { site } from "@/config/site";
import { findGuardByBadge, guardBadgeDirectory } from "@/data/guard-directory";
import { localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localDigits } from "@/i18n/format";
import { Icon } from "@/components/ui/Icon";

export function GuardVerifierClient({
  locale,
  d,
  initialCode = "",
}: {
  locale: Locale;
  d: Dictionary;
  initialCode?: string;
}) {
  const router = useRouter();
  const v = d.decisionEngine.verifier;
  const [query, setQuery] = useState(initialCode);
  const [lookupCode, setLookupCode] = useState(initialCode);

  const match = lookupCode ? findGuardByBadge(lookupCode) : undefined;

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = query.trim().toUpperCase();
    if (!cleaned) return;
    setLookupCode(cleaned);
    router.push(localePath(locale, `/verify/${encodeURIComponent(cleaned)}`));
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <form onSubmit={handleSearch} className="rounded-2xl border border-ink-200 bg-white p-6 shadow-card">
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={v.placeholder}
            aria-label={v.placeholder}
            className="min-h-12 flex-1 rounded-xl border border-ink-300 px-4 py-3 font-mono text-base uppercase text-ink-900 focus:border-brand-700 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-700 px-6 py-3 font-semibold text-white transition-colors hover:bg-brand-800"
          >
            <Icon name="qr-code" className="size-5" />
            {v.verifyBtn}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-ink-500">{v.samplesLabel}</span>
          {guardBadgeDirectory.map((g) => (
            <Link
              key={g.badgeCode}
              href={localePath(locale, `/verify/${g.badgeCode}`)}
              className="rounded-full border border-ink-200 bg-paper px-3 py-1 font-mono font-semibold text-navy-900 hover:border-brand-400"
            >
              {g.badgeCode}
            </Link>
          ))}
        </div>
      </form>

      {lookupCode && !match && (
        <div className="rounded-2xl border border-alert-100 bg-alert-50 p-6" role="alert">
          <p className="flex items-center gap-2 text-lg font-bold text-alert-700">
            <Icon name="triangle-alert" className="size-6" />
            {v.notFoundTitle} ({lookupCode})
          </p>
          <p className="mt-2 text-sm text-ink-700">{v.notFoundText}</p>
          <a
            href={site.hotline.href}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-alert-600 px-4 py-2.5 text-sm font-semibold text-white"
          >
            <Icon name="phone" className="size-4" />
            {d.cta.hotline}: {site.hotline.display}
          </a>
        </div>
      )}

      {match && (
        <article className="overflow-hidden rounded-3xl border border-ink-200 bg-white shadow-lift">
          <div className="flex flex-wrap items-center justify-between gap-4 bg-navy-900 px-6 py-5 text-white">
            <div>
              <span className="font-mono text-xs text-gold-300">{match.badgeCode}</span>
              <h2 className="mt-0.5 text-2xl font-bold text-white">
                {locale === "bn" ? match.nameBn : match.nameEn}
              </h2>
              <p className="text-sm text-white/75">{locale === "bn" ? match.roleBn : match.roleEn}</p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold ${
                match.status === "active" ? "bg-brand-600 text-white" : "bg-gold-500 text-navy-950"
              }`}
            >
              <Icon name="badge-check" className="size-4" />
              {match.status === "active" ? v.statusActive : v.statusLeave}
            </span>
          </div>

          <div className="space-y-6 p-6 sm:p-8">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-xl bg-paper p-3.5">
                <span className="block text-xs text-ink-500">{v.tierLabel}</span>
                <strong className="mt-1 block text-sm text-navy-900">{v.tiers[match.tier]}</strong>
              </div>
              <div className="rounded-xl bg-paper p-3.5">
                <span className="block text-xs text-ink-500">{v.ratingLabel}</span>
                <strong className="mt-1 block text-sm text-navy-900">
                  ★ {localDigits(match.compositeScore.toFixed(1), locale)} / {localDigits("5.0", locale)}
                </strong>
              </div>
              <div className="rounded-xl bg-paper p-3.5">
                <span className="block text-xs text-ink-500">{v.experienceLabel}</span>
                <strong className="mt-1 block text-sm text-navy-900">
                  {localDigits(match.yearsService, locale)} {v.yearsUnit}
                </strong>
              </div>
              <div className="rounded-xl bg-paper p-3.5">
                <span className="block text-xs text-ink-500">{v.shiftsLabel}</span>
                <strong className="mt-1 block text-sm text-navy-900">
                  {localDigits(match.completedShifts, locale)}
                </strong>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-ink-200 p-4">
                <span className="block text-xs font-semibold text-ink-500">{v.assignedSiteLabel}</span>
                <p className="mt-1 font-semibold text-navy-900">
                  {locale === "bn" ? match.assignedSiteBn : match.assignedSiteEn}
                </p>
              </div>
              <div className="rounded-2xl border border-ink-200 p-4">
                <span className="block text-xs font-semibold text-ink-500">{v.handlerLabel}</span>
                <p className="mt-1 font-semibold text-navy-900">
                  {locale === "bn" ? match.handlerNameBn : match.handlerNameEn}
                </p>
                <p className="mt-0.5 font-mono text-xs text-brand-700">{match.handlerPhone}</p>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-navy-900">{v.clearancesTitle}</h3>
              <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {(
                  [
                    ["nid", match.vetting.nidVerified],
                    ["police", match.vetting.policeCleared],
                    ["medical", match.vetting.medicalFit],
                    ["fire", match.vetting.fireTrained],
                  ] as const
                ).map(([key, passed]) => (
                  <li
                    key={key}
                    className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm font-medium ${
                      passed
                        ? "border-brand-200 bg-brand-50 text-brand-800"
                        : "border-ink-200 bg-paper text-ink-500"
                    }`}
                  >
                    <Icon name={passed ? "check" : "clock"} className="size-4 shrink-0" strokeWidth={2.5} />
                    <span>{v.seals[key]}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="border-t border-ink-100 pt-4 text-xs text-ink-500">{v.privacyFooter}</p>
          </div>
        </article>
      )}
    </div>
  );
}
