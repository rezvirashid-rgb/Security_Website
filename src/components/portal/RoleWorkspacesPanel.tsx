"use client";

import { useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localDigits } from "@/i18n/format";
import type { SafeGuardDTO } from "@/lib/pdpo";
import type {
  AuditLogEntry,
  ClientSite,
  DeploymentRecord,
  GuardReview,
  HandlerProfile,
  InspectionLog,
} from "@/lib/portal-types";

export function HandlerOpsPanel({
  locale,
  d,
  handlers,
  sites,
  guards,
  inspections,
  onReload,
}: {
  locale: Locale;
  d: Dictionary;
  handlers: HandlerProfile[];
  sites: ClientSite[];
  guards: SafeGuardDTO[];
  inspections: InspectionLog[];
  onReload: () => Promise<void>;
}) {
  const hd = d.portal.handlerDesk;
  const handler = handlers[0];

  const [siteId, setSiteId] = useState(sites[0]?.id ?? "");
  const [guardId, setGuardId] = useState(guards[0]?.id ?? "");
  const [shiftPeriod, setShiftPeriod] = useState<"day" | "night">("night");
  const [checkInMethod, setCheckInMethod] = useState<"gps-qr" | "nfc-tag">("nfc-tag");
  const [turnoutOk, setTurnoutOk] = useState(true);
  const [logbookSigned, setLogbookSigned] = useState(true);
  const [notes, setNotes] = useState("");

  async function submitInspection(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/portal/inspections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ siteId, guardId, shiftPeriod, checkInMethod, turnoutOk, logbookSigned, notes }),
    });
    if (res.ok) {
      setNotes("");
      await onReload();
    }
  }

  return (
    <div className="space-y-8">
      {handler && (
        <div className="rounded-3xl bg-navy-900 p-6 text-white shadow-lift sm:p-8">
          <h2 className="text-xl font-bold text-gold-300">{hd.profileTitle}</h2>
          <p className="mt-1 text-2xl font-bold">{locale === "bn" ? handler.nameBn : handler.nameEn}</p>
          <p className="text-sm text-white/75">{locale === "bn" ? handler.rankBn : handler.rankEn}</p>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl bg-navy-950/70 p-3.5">
              <span className="block text-xs text-white/60">{hd.activeSites}</span>
              <strong className="text-xl">{localDigits(handler.activeSitesCount, locale)}</strong>
            </div>
            <div className="rounded-2xl bg-navy-950/70 p-3.5">
              <span className="block text-xs text-white/60">{hd.inspectionSla}</span>
              <strong className="text-xl text-brand-400">{localDigits(handler.inspectionSlaPct, locale)}%</strong>
            </div>
            <div className="rounded-2xl bg-navy-950/70 p-3.5">
              <span className="block text-xs text-white/60">{hd.clientRetention}</span>
              <strong className="text-xl text-brand-400">{localDigits(handler.clientRetentionPct, locale)}%</strong>
            </div>
            <div className="rounded-2xl bg-navy-950/70 p-3.5">
              <span className="block text-xs text-white/60">{hd.welfareScore}</span>
              <strong className="text-xl text-gold-400">★ {localDigits(handler.welfarePulseAvg.toFixed(1), locale)}</strong>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={submitInspection} className="space-y-4 rounded-2xl border border-ink-200 bg-white p-6 shadow-card">
        <h3 className="text-lg font-bold text-navy-900">{hd.logInspectionTitle}</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold text-navy-900">
            {hd.selectSite}
            <select value={siteId} onChange={(e) => setSiteId(e.target.value)} className="mt-1.5 min-h-11 w-full rounded-xl border border-ink-300 px-3">
              {sites.map((s) => (
                <option key={s.id} value={s.id}>
                  {locale === "bn" ? s.orgNameBn : s.orgNameEn}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold text-navy-900">
            {hd.selectGuard}
            <select value={guardId} onChange={(e) => setGuardId(e.target.value)} className="mt-1.5 min-h-11 w-full rounded-xl border border-ink-300 px-3">
              {guards.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.badgeCode} · {locale === "bn" ? g.nameBn : g.nameEn}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold text-navy-900">
            {hd.shiftPeriod}
            <select value={shiftPeriod} onChange={(e) => setShiftPeriod(e.target.value as "day" | "night")} className="mt-1.5 min-h-11 w-full rounded-xl border border-ink-300 px-3">
              <option value="day">{hd.day}</option>
              <option value="night">{hd.night}</option>
            </select>
          </label>
          <label className="text-sm font-semibold text-navy-900">
            {hd.checkInMethod}
            <select value={checkInMethod} onChange={(e) => setCheckInMethod(e.target.value as "gps-qr" | "nfc-tag")} className="mt-1.5 min-h-11 w-full rounded-xl border border-ink-300 px-3">
              <option value="nfc-tag">NFC Patrol Tag</option>
              <option value="gps-qr">GPS + Site QR</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap gap-6 text-sm text-ink-700">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={turnoutOk} onChange={(e) => setTurnoutOk(e.target.checked)} className="size-4 accent-brand-700" />
            {hd.turnoutOk}
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={logbookSigned} onChange={(e) => setLogbookSigned(e.target.checked)} className="size-4 accent-brand-700" />
            {hd.logbookSigned}
          </label>
        </div>

        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={hd.notesLabel}
          className="min-h-11 w-full rounded-xl border border-ink-300 px-3.5 text-sm"
        />
        <button type="submit" className="min-h-11 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white">
          {hd.submitInspection}
        </button>
      </form>

      <div className="rounded-2xl border border-ink-200 bg-white p-6">
        <h3 className="text-base font-bold text-navy-900">{hd.recentInspections}</h3>
        <ul className="mt-4 space-y-3 text-sm">
          {inspections.slice(0, 6).map((ins) => (
            <li key={ins.id} className="rounded-xl bg-paper p-3.5">
              <div className="flex justify-between text-xs text-ink-500">
                <span>{ins.shiftPeriod.toUpperCase()} · {ins.checkInMethod.toUpperCase()}</span>
                <span>{ins.createdAt.slice(0, 16).replace("T", " ")}</span>
              </div>
              <p className="mt-1 text-ink-800">{locale === "bn" ? ins.notesBn : ins.notesEn}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function ClientFeedbackPanel({
  locale,
  d,
  deployments,
  guards,
  onReload,
}: {
  locale: Locale;
  d: Dictionary;
  deployments: DeploymentRecord[];
  guards: SafeGuardDTO[];
  onReload: () => Promise<void>;
}) {
  const cd = d.portal.clientDesk;
  const crit = d.portal.reviews.criteria;

  const [deploymentId, setDeploymentId] = useState(deployments[0]?.id ?? "");
  const [punctuality, setPunctuality] = useState(5);
  const [turnout, setTurnout] = useState(5);
  const [protocol, setProtocol] = useState(4.5);
  const [conduct, setConduct] = useState(5);
  const [incidentReadiness, setIncidentReadiness] = useState(4.5);
  const [comment, setComment] = useState("");
  const [wouldRehire, setWouldRehire] = useState(true);
  const [saved, setSaved] = useState(false);

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/portal/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        deploymentId,
        scores: { punctuality, turnout, protocol, conduct, incidentReadiness },
        comment,
        wouldRehire,
      }),
    });
    if (res.ok) {
      setSaved(true);
      setComment("");
      await onReload();
    }
  }

  return (
    <form onSubmit={submitReview} className="space-y-5 rounded-3xl border border-ink-200 bg-white p-6 shadow-card sm:p-8">
      <div>
        <h2 className="text-xl font-bold text-navy-900">{cd.title}</h2>
        <p className="mt-1 text-sm text-ink-600">{cd.lead}</p>
      </div>

      {saved && (
        <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-800" role="status">
          {cd.savedMsg}
        </p>
      )}

      <label className="block text-sm font-semibold text-navy-900">
        {cd.selectDeployment}
        <select value={deploymentId} onChange={(e) => setDeploymentId(e.target.value)} className="mt-1.5 min-h-11 w-full rounded-xl border border-ink-300 px-3">
          {deployments.map((dep) => {
            const g = guards.find((x) => x.id === dep.guardId);
            return (
              <option key={dep.id} value={dep.id}>
                {g?.badgeCode} ({locale === "bn" ? g?.nameBn : g?.nameEn}) — {locale === "bn" ? dep.companyLabelBn : dep.companyLabelEn}
              </option>
            );
          })}
        </select>
      </label>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(
          [
            [crit.punctuality, punctuality, setPunctuality],
            [crit.turnout, turnout, setTurnout],
            [crit.protocol, protocol, setProtocol],
            [crit.conduct, conduct, setConduct],
            [crit.incidentReadiness, incidentReadiness, setIncidentReadiness],
          ] as const
        ).map(([label, val, setter]) => (
          <label key={label} className="rounded-xl bg-paper p-3 text-xs font-semibold text-navy-900">
            {label}: <strong className="text-brand-700">{localDigits(val, locale)}</strong>
            <input
              type="range"
              min={1}
              max={5}
              step={0.5}
              value={val}
              onChange={(e) => setter(Number(e.target.value))}
              className="mt-2 w-full accent-brand-700"
            />
          </label>
        ))}
      </div>

      <label className="block text-sm font-semibold text-navy-900">
        {cd.commentLabel}
        <textarea
          rows={3}
          required
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="mt-1.5 w-full rounded-xl border border-ink-300 p-3 text-sm"
        />
      </label>

      <label className="flex items-center gap-2.5 text-sm text-ink-700">
        <input type="checkbox" checked={wouldRehire} onChange={(e) => setWouldRehire(e.target.checked)} className="size-4 accent-brand-700" />
        {cd.wouldRehireLabel}
      </label>

      <button type="submit" className="min-h-11 rounded-xl bg-brand-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-800">
        {cd.submitReview}
      </button>
    </form>
  );
}

export function AdminOpsPanel({
  locale,
  d,
  reviews,
  guards,
  auditLogs,
  onReload,
}: {
  locale: Locale;
  d: Dictionary;
  reviews: GuardReview[];
  guards: SafeGuardDTO[];
  auditLogs: AuditLogEntry[];
  onReload: () => Promise<void>;
}) {
  const ad = d.portal.adminDesk;
  const [skill, setSkill] = useState("rmg-audit");

  async function moderate(reviewId: string, action: "approve" | "flag" | "resolve-appeal") {
    const res = await fetch("/api/portal/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reviewId, action }),
    });
    if (res.ok) await onReload();
  }

  const matchedGuards = [...guards]
    .map((g) => {
      const hasSkill = g.specializations.includes(skill);
      const fit = Math.min(99, Math.round((hasSkill ? 35 : 10) + g.compositeScore * 11 + g.attendancePct * 0.1));
      return { guard: g, fit };
    })
    .sort((a, b) => b.fit - a.fit);

  return (
    <div className="space-y-8">
      {/* Smart Guard-to-Site Matcher */}
      <section className="rounded-2xl border border-ink-200 bg-white p-6 shadow-card">
        <h2 className="text-lg font-bold text-navy-900">{ad.matchingTitle}</h2>
        <p className="mt-1 text-sm text-ink-600">{ad.matchingLead}</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <select value={skill} onChange={(e) => setSkill(e.target.value)} className="min-h-10 rounded-xl border border-ink-300 px-3 text-sm">
            {(Object.keys(ad.matchSkills) as Array<keyof typeof ad.matchSkills>).map((k) => (
              <option key={k} value={k}>
                {ad.matchSkills[k]}
              </option>
            ))}
          </select>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {matchedGuards.map(({ guard, fit }) => (
            <div key={guard.id} className="rounded-xl border border-ink-200 bg-paper p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-brand-700">{guard.badgeCode}</span>
                <span className="rounded-full bg-navy-900 px-2.5 py-0.5 text-xs font-bold text-gold-300">
                  {ad.matchScore}: {localDigits(fit, locale)}%
                </span>
              </div>
              <p className="mt-2 font-bold text-navy-900">{locale === "bn" ? guard.nameBn : guard.nameEn}</p>
              <p className="text-xs text-ink-600">
                ★ {localDigits(guard.compositeScore.toFixed(1), locale)} · {localDigits(guard.attendancePct, locale)}%
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Moderation & Appeals */}
      <section className="rounded-2xl border border-ink-200 bg-white p-6 shadow-card">
        <h2 className="text-lg font-bold text-navy-900">{ad.moderationTitle}</h2>
        <div className="mt-4 space-y-3">
          {reviews.map((rev) => (
            <div key={rev.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-paper p-4 text-sm">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-navy-900">
                  {locale === "bn" ? rev.companyLabelBn : rev.companyLabelEn} · ★ {rev.weightedScore}
                </p>
                <p className="text-xs text-ink-600">{locale === "bn" ? rev.commentBn : rev.commentEn}</p>
                {rev.appealReason && (
                  <p className="mt-1 text-xs font-semibold text-alert-700">Appeal: {rev.appealReason}</p>
                )}
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <button type="button" onClick={() => moderate(rev.id, "approve")} className="rounded-lg bg-brand-700 px-3 py-1.5 font-semibold text-white">
                  {ad.approveBtn}
                </button>
                <button type="button" onClick={() => moderate(rev.id, "flag")} className="rounded-lg bg-alert-600 px-3 py-1.5 font-semibold text-white">
                  {ad.flagBtn}
                </button>
                {rev.appealStatus === "submitted" && (
                  <button type="button" onClick={() => moderate(rev.id, "resolve-appeal")} className="rounded-lg bg-navy-900 px-3 py-1.5 font-semibold text-gold-300">
                    {ad.resolveAppealBtn}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Immutable Audit Trail */}
      <section className="rounded-2xl border border-ink-200 bg-white p-6">
        <h2 className="text-lg font-bold text-navy-900">{ad.auditTitle}</h2>
        <ul className="mt-3 space-y-2 font-mono text-xs text-ink-700">
          {auditLogs.slice(0, 10).map((log) => (
            <li key={log.id} className="rounded-lg bg-paper px-3 py-2">
              [{log.createdAt.slice(0, 19)}] <strong>{log.action}</strong> ({log.actorRole}) → {log.targetId}: {log.details}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
