"use client";

import Link from "next/link";
import { localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localDigits } from "@/i18n/format";
import type { SafeGuardDTO } from "@/lib/pdpo";
import type { DeploymentRecord, HandlerProfile, PortalUser } from "@/lib/portal-types";
import { Icon } from "@/components/ui/Icon";

export function GuardPassportPanel({
  locale,
  d,
  viewer,
  guards,
  selectedGuardId,
  onSelectGuard,
  handlers,
  deployments,
}: {
  locale: Locale;
  d: Dictionary;
  viewer: PortalUser;
  guards: SafeGuardDTO[];
  selectedGuardId: string;
  onSelectGuard: (id: string) => void;
  handlers: HandlerProfile[];
  deployments: DeploymentRecord[];
}) {
  const p = d.portal.passport;
  const tiers = d.decisionEngine.verifier.tiers;
  const guard = guards.find((g) => g.id === selectedGuardId) ?? guards[0];
  if (!guard) return null;

  const handler = handlers.find((h) => h.id === guard.handlerId);
  const guardDeployments = deployments.filter((dep) => dep.guardId === guard.id);

  return (
    <div className="space-y-8">
      {viewer.role !== "guard" && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-ink-200 bg-white p-4">
          <span className="text-sm font-bold text-navy-900">{p.selectGuard}:</span>
          {guards.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => onSelectGuard(g.id)}
              className={`min-h-9 rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
                g.id === guard.id
                  ? "bg-navy-900 text-gold-300"
                  : "border border-ink-200 bg-paper text-ink-700 hover:border-brand-300"
              }`}
            >
              {g.badgeCode} · {locale === "bn" ? g.nameBn : g.nameEn}
            </button>
          ))}
        </div>
      )}

      {/* Career Passport Header Card */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl bg-navy-900 p-6 text-white shadow-lift sm:p-8 lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="font-mono text-xs text-gold-300">
                {p.badgeCode}: {guard.badgeCode}
              </span>
              <h2 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
                {locale === "bn" ? guard.nameBn : guard.nameEn}
              </h2>
              <p className="text-sm text-white/75">{locale === "bn" ? guard.roleTitleBn : guard.roleTitleEn}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-500 px-3.5 py-1.5 text-xs font-bold text-navy-950">
              <Icon name="award" className="size-4" />
              {tiers[guard.rankTier]}
            </span>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl bg-navy-950/70 p-3.5">
              <span className="block text-xs text-white/60">{p.compositeScore}</span>
              <strong className="mt-1 block text-xl text-gold-400">
                ★ {localDigits(guard.compositeScore.toFixed(1), locale)}
              </strong>
            </div>
            <div className="rounded-2xl bg-navy-950/70 p-3.5">
              <span className="block text-xs text-white/60">{p.attendance}</span>
              <strong className="mt-1 block text-xl text-white">
                {localDigits(guard.attendancePct, locale)}%
              </strong>
            </div>
            <div className="rounded-2xl bg-navy-950/70 p-3.5">
              <span className="block text-xs text-white/60">{p.punctuality}</span>
              <strong className="mt-1 block text-xl text-white">
                {localDigits(guard.punctualityPct, locale)}%
              </strong>
            </div>
            <div className="rounded-2xl bg-navy-950/70 p-3.5">
              <span className="block text-xs text-white/60">{p.yearsService}</span>
              <strong className="mt-1 block text-xl text-white">
                {localDigits(guard.yearsService, locale)} {d.decisionEngine.verifier.yearsUnit}
              </strong>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5 text-sm">
            <div>
              <span className="block text-xs text-white/60">{p.handlerLabel}</span>
              <span className="font-semibold text-white">
                {handler ? (locale === "bn" ? handler.nameBn : handler.nameEn) : "—"}
              </span>
            </div>
            <div className="flex flex-wrap gap-2 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                <Icon name="printer" className="size-3.5" />
                {p.printIdBtn}
              </button>
              <Link
                href={localePath(locale, `/verify/${guard.badgeCode}`)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-500"
              >
                <Icon name="qr-code" className="size-3.5" />
                {p.verifyPublicLink}
              </Link>
            </div>
          </div>
        </div>

        {/* Vetting & PDPO Seals */}
        <div className="rounded-3xl border border-ink-200 bg-white p-6 shadow-card lg:col-span-4">
          <h3 className="flex items-center gap-2 text-base font-bold text-navy-900">
            <Icon name="shield-check" className="size-5 text-brand-700" />
            {p.vettingTitle}
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {(
              [
                ["nid", guard.vetting.nidVerified],
                ["police", guard.vetting.policeCleared],
                ["medical", guard.vetting.medicalFit],
                ["reference", guard.vetting.referenceChecked],
              ] as const
            ).map(([key, ok]) => (
              <li
                key={key}
                className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 font-medium ${
                  ok ? "border-brand-200 bg-brand-50 text-brand-800" : "border-ink-200 bg-paper text-ink-500"
                }`}
              >
                <Icon name={ok ? "check" : "clock"} className="size-4 shrink-0" strokeWidth={2.5} />
                <span>{p.vettingItems[key]}</span>
              </li>
            ))}
          </ul>
          {guard.vetting.internalNidLast4Masked && (
            <p className="mt-3 rounded-lg bg-navy-900 px-3 py-2 font-mono text-xs text-gold-300">
              Admin NID Ref: {guard.vetting.internalNidLast4Masked}
            </p>
          )}
          <p className="mt-3 text-xs text-ink-500">{p.pdpoNote}</p>
        </div>
      </div>

      {/* Previous Work History Timeline */}
      <section className="rounded-3xl border border-ink-200 bg-white p-6 shadow-card sm:p-8">
        <h3 className="text-xl font-bold text-navy-900">{p.historyTitle}</h3>
        <div className="mt-6 space-y-4">
          {guardDeployments.map((dep) => (
            <article
              key={dep.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-ink-200 bg-paper p-5 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      dep.completionStatus === "active"
                        ? "bg-brand-700 text-white"
                        : dep.completionStatus === "promoted"
                          ? "bg-gold-500 text-navy-950"
                          : "bg-navy-900 text-white"
                    }`}
                  >
                    {p.statuses[dep.completionStatus]}
                  </span>
                  <span className="font-mono text-xs text-ink-500">
                    {dep.startedAt} → {dep.endedAt ?? "Present"}
                  </span>
                </div>
                <h4 className="mt-2 text-lg font-bold text-navy-900">
                  {locale === "bn" ? dep.companyLabelBn : dep.companyLabelEn}
                </h4>
                <p className="text-sm text-ink-700">
                  {locale === "bn" ? dep.postRoleBn : dep.postRoleEn} ({dep.shiftType})
                </p>
                <p className="mt-1 text-xs text-ink-500">
                  {p.signoffLabel}: {locale === "bn" ? dep.handlerSignoffNameBn : dep.handlerSignoffNameEn}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center sm:min-w-[16rem]">
                <div className="rounded-xl bg-white p-2.5 ring-1 ring-ink-200">
                  <span className="block text-[0.7rem] text-ink-500">{p.shiftsLabel}</span>
                  <strong className="text-sm text-navy-900">{localDigits(dep.shiftsCompleted, locale)}</strong>
                </div>
                <div className="rounded-xl bg-white p-2.5 ring-1 ring-ink-200">
                  <span className="block text-[0.7rem] text-ink-500">{p.attendance}</span>
                  <strong className="text-sm text-brand-700">{localDigits(dep.attendancePct, locale)}%</strong>
                </div>
                <div className="rounded-xl bg-white p-2.5 ring-1 ring-ink-200">
                  <span className="block text-[0.7rem] text-ink-500">{p.punctuality}</span>
                  <strong className="text-sm text-brand-700">{localDigits(dep.punctualityPct, locale)}%</strong>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
