"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localDigits } from "@/i18n/format";
import {
  RISK_QUESTIONS,
  calculateRiskAudit,
  type RiskAnswer,
  type RiskCategory,
  type RiskQuestionId,
} from "@/lib/decision-engine";
import { Icon } from "@/components/ui/Icon";

const initialAnswers: Record<RiskQuestionId, RiskAnswer> = {
  q1: "partial",
  q2: "no",
  q3: "yes",
  q4: "partial",
  q5: "yes",
  q6: "yes",
  q7: "partial",
  q8: "no",
  q9: "partial",
  q10: "no",
};

export function RiskAuditTool({ locale, d }: { locale: Locale; d: Dictionary }) {
  const ra = d.decisionEngine.riskAudit;
  const [answers, setAnswers] = useState<Record<RiskQuestionId, RiskAnswer>>(initialAnswers);

  const result = useMemo(() => calculateRiskAudit(answers), [answers]);

  const gradeStyle =
    result.grade === "strong"
      ? "bg-brand-700 text-white"
      : result.grade === "moderate"
        ? "bg-gold-500 text-navy-950"
        : "bg-alert-600 text-white";

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-7">
        {RISK_QUESTIONS.map((item, idx) => {
          const qCopy = ra.questions[item.id];
          const val = answers[item.id];
          return (
            <fieldset key={item.id} className="rounded-2xl border border-ink-200 bg-white p-5 shadow-card">
              <legend className="sr-only">{qCopy.q}</legend>
              <p className="font-semibold text-navy-900">
                <span className="mr-2 inline-grid size-6 place-items-center rounded-full bg-navy-900 text-xs font-bold text-gold-300">
                  {localDigits(idx + 1, locale)}
                </span>
                {qCopy.q}
              </p>
              <div className="mt-4 grid gap-2 sm:grid-cols-3">
                {(["yes", "partial", "no"] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [item.id]: opt }))}
                    className={`min-h-10 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                      val === opt
                        ? opt === "yes"
                          ? "border-brand-700 bg-brand-700 text-white"
                          : opt === "partial"
                            ? "border-gold-600 bg-gold-500 text-navy-950"
                            : "border-alert-600 bg-alert-600 text-white"
                        : "border-ink-200 bg-paper text-ink-700 hover:border-ink-300"
                    }`}
                  >
                    {ra.options[opt]}
                  </button>
                ))}
              </div>
            </fieldset>
          );
        })}
      </div>

      <aside className="lg:col-span-5">
        <div className="space-y-6 lg:sticky lg:top-28">
          <div className="rounded-3xl bg-navy-900 p-6 text-white shadow-lift sm:p-8">
            <p className="text-xs font-semibold text-gold-300">{ra.scoreTitle}</p>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-5xl font-bold text-white">{localDigits(result.score, locale)}</span>
              <span className="text-lg text-white/60">/ {localDigits(100, locale)}</span>
            </div>
            <p className={`mt-3 inline-block rounded-full px-3.5 py-1 text-xs font-bold ${gradeStyle}`}>
              {ra.grades[result.grade]}
            </p>

            <div className="mt-6 space-y-3">
              {(Object.keys(result.categories) as RiskCategory[]).map((cat) => {
                const pct = result.categories[cat];
                return (
                  <div key={cat}>
                    <div className="flex justify-between text-xs text-white/80">
                      <span>{ra.categories[cat]}</span>
                      <span>{localDigits(pct, locale)}%</span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-white/15">
                      <div
                        className="h-full rounded-full bg-gold-400 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 border-t border-white/10 pt-5">
              <h2 className="text-sm font-bold text-gold-300">{ra.gapsTitle}</h2>
              {result.flaggedIds.length === 0 ? (
                <p className="mt-2 text-sm text-white/80">{ra.noGaps}</p>
              ) : (
                <ul className="mt-3 space-y-2.5">
                  {result.flaggedIds.slice(0, 5).map((id) => (
                    <li key={id} className="flex items-start gap-2 text-xs text-white/85">
                      <Icon name="triangle-alert" className="mt-0.5 size-4 shrink-0 text-gold-400" />
                      <span>{ra.questions[id].fix}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <Link
              href={localePath(locale, "/quote")}
              className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500"
            >
              {ra.ctaButton}
              <Icon name="arrow-right" className="size-4" />
            </Link>
          </div>
        </div>
      </aside>
    </div>
  );
}
