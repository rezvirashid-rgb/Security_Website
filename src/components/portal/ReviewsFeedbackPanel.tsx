"use client";

import { useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localDigits } from "@/i18n/format";
import type { SafeGuardDTO } from "@/lib/pdpo";
import type { GuardReview, PortalUser } from "@/lib/portal-types";
import { Icon } from "@/components/ui/Icon";

export function ReviewsFeedbackPanel({
  locale,
  d,
  viewer,
  guard,
  reviews,
  onReload,
}: {
  locale: Locale;
  d: Dictionary;
  viewer: PortalUser;
  guard: SafeGuardDTO;
  reviews: GuardReview[];
  onReload: () => Promise<void>;
}) {
  const rCopy = d.portal.reviews;
  const guardReviews = reviews.filter((r) => r.guardId === guard.id);

  const [appealTargetId, setAppealTargetId] = useState<string | null>(null);
  const [appealReason, setAppealReason] = useState("");
  const [fairness, setFairness] = useState(5);
  const [relief, setRelief] = useState(5);
  const [respect, setRespect] = useState(5);
  const [pulseComment, setPulseComment] = useState("");
  const [pulseDone, setPulseDone] = useState(false);

  async function submitAppeal(reviewId: string) {
    const res = await fetch("/api/portal/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reviewId, action: "appeal", appealReason }),
    });
    if (res.ok) {
      setAppealTargetId(null);
      setAppealReason("");
      await onReload();
    }
  }

  async function submitPulse(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/portal/welfare", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fairnessScore: fairness,
        reliefTimelinessScore: relief,
        respectScore: respect,
        comment: pulseComment,
      }),
    });
    if (res.ok) {
      setPulseDone(true);
      setPulseComment("");
      await onReload();
    }
  }

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-brand-200 bg-brand-50 p-5 text-sm text-navy-900">
        <p className="font-bold">{rCopy.title}</p>
        <p className="mt-1 text-ink-700">{rCopy.formulaNote}</p>
      </div>

      <div className="space-y-4">
        {guardReviews.map((rev) => (
          <article key={rev.id} className="rounded-2xl border border-ink-200 bg-white p-6 shadow-card">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-navy-900 px-2.5 py-0.5 font-semibold text-gold-300">
                    {locale === "bn" ? rev.companyLabelBn : rev.companyLabelEn}
                  </span>
                  <span className="rounded-full bg-brand-50 px-2.5 py-0.5 font-semibold text-brand-700">
                    {rCopy.statusBadges[rev.moderationStatus]}
                  </span>
                  <span className="text-ink-500">{rev.createdAt}</span>
                </div>
                <p className="mt-3 text-base text-ink-800">
                  {locale === "bn" ? rev.commentBn : rev.commentEn}
                </p>
              </div>
              <div className="rounded-xl bg-paper px-4 py-2 text-center ring-1 ring-ink-200">
                <span className="block text-xl font-bold text-navy-900">
                  ★ {localDigits(rev.weightedScore.toFixed(1), locale)}
                </span>
                <span className="text-[0.7rem] text-ink-500">/ {localDigits("5.0", locale)}</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 text-xs sm:grid-cols-5">
              {(["punctuality", "turnout", "protocol", "conduct", "incidentReadiness"] as const).map((k) => (
                <div key={k} className="rounded-lg bg-paper px-3 py-2">
                  <span className="block truncate text-ink-500">{rCopy.criteria[k]}</span>
                  <strong className="text-navy-900">{localDigits(rev.scores[k], locale)}/5</strong>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-ink-100 pt-3 text-xs">
              {rev.wouldRehire ? (
                <span className="inline-flex items-center gap-1.5 font-semibold text-brand-700">
                  <Icon name="check-circle-2" className="size-4" />
                  {rCopy.wouldRehire}
                </span>
              ) : (
                <span />
              )}

              {viewer.role === "guard" && rev.appealStatus === "none" && (
                <button
                  type="button"
                  onClick={() => setAppealTargetId(rev.id)}
                  className="rounded-lg border border-ink-300 px-3 py-1.5 font-semibold text-navy-900 hover:border-brand-500"
                >
                  {rCopy.appealBtn}
                </button>
              )}
              {rev.appealStatus === "submitted" && (
                <span className="rounded-full bg-gold-300/30 px-3 py-1 font-semibold text-navy-900">
                  {rCopy.appealSubmitted}
                </span>
              )}
              {(rev.appealStatus === "resolved-adjusted" || rev.appealStatus === "resolved-upheld") && (
                <span className="rounded-full bg-brand-50 px-3 py-1 font-semibold text-brand-800">
                  {rCopy.appealResolved}
                </span>
              )}
            </div>

            {appealTargetId === rev.id && (
              <div className="mt-4 space-y-2 rounded-xl border border-ink-200 bg-paper p-4">
                <textarea
                  value={appealReason}
                  onChange={(e) => setAppealReason(e.target.value)}
                  placeholder={rCopy.appealPlaceholder}
                  rows={2}
                  className="w-full rounded-lg border border-ink-300 bg-white p-2.5 text-sm"
                />
                <button
                  type="button"
                  onClick={() => submitAppeal(rev.id)}
                  className="rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white"
                >
                  {rCopy.appealSubmit}
                </button>
              </div>
            )}
          </article>
        ))}
      </div>

      {/* Anonymous Handler Welfare Pulse (Guard only) */}
      {viewer.role === "guard" && (
        <form onSubmit={submitPulse} className="space-y-4 rounded-3xl border border-ink-200 bg-white p-6 shadow-card">
          <div>
            <h3 className="text-lg font-bold text-navy-900">{rCopy.welfareTitle}</h3>
            <p className="mt-1 text-sm text-ink-600">{rCopy.welfareLead}</p>
          </div>
          {pulseDone && (
            <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-800" role="status">
              {rCopy.welfareDone}
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="text-sm font-semibold text-navy-900">
              {rCopy.welfareFairness} ({localDigits(fairness, locale)})
              <input
                type="range"
                min={1}
                max={5}
                value={fairness}
                onChange={(e) => setFairness(Number(e.target.value))}
                className="mt-2 w-full accent-brand-700"
              />
            </label>
            <label className="text-sm font-semibold text-navy-900">
              {rCopy.welfareRelief} ({localDigits(relief, locale)})
              <input
                type="range"
                min={1}
                max={5}
                value={relief}
                onChange={(e) => setRelief(Number(e.target.value))}
                className="mt-2 w-full accent-brand-700"
              />
            </label>
            <label className="text-sm font-semibold text-navy-900">
              {rCopy.welfareRespect} ({localDigits(respect, locale)})
              <input
                type="range"
                min={1}
                max={5}
                value={respect}
                onChange={(e) => setRespect(Number(e.target.value))}
                className="mt-2 w-full accent-brand-700"
              />
            </label>
          </div>
          <input
            type="text"
            value={pulseComment}
            onChange={(e) => setPulseComment(e.target.value)}
            placeholder={rCopy.welfareComment}
            className="min-h-11 w-full rounded-xl border border-ink-300 px-3.5 text-sm"
          />
          <button
            type="submit"
            className="min-h-11 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"
          >
            {rCopy.welfareSubmit}
          </button>
        </form>
      )}
    </div>
  );
}
