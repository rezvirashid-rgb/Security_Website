"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localDigits } from "@/i18n/format";
import type { SafeGuardDTO } from "@/lib/pdpo";
import type { PortalUser, TrainingEnrollment, TrainingModule } from "@/lib/portal-types";
import { Icon } from "@/components/ui/Icon";

interface TrainingPayload {
  user: PortalUser | null;
  modules: TrainingModule[];
  enrollments: TrainingEnrollment[];
  guards: SafeGuardDTO[];
}

export function TrainingAcademyClient({ locale, d }: { locale: Locale; d: Dictionary }) {
  const tp = d.trainingPage;
  const [data, setData] = useState<TrainingPayload | null>(null);
  const [selectedModId, setSelectedModId] = useState("mod-1");
  const [playing, setPlaying] = useState(false);
  const [quality, setQuality] = useState<"360p" | "720p">("360p");
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [watchPctMap, setWatchPctMap] = useState<Record<string, number>>({});
  const [checkpointMap, setCheckpointMap] = useState<Record<string, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizFeedback, setQuizFeedback] = useState<{ score: number; passed: boolean; persisted: boolean } | null>(null);
  const [signoffGuardId, setSignoffGuardId] = useState("g-3");

  const reload = useCallback(async () => {
    const res = await fetch("/api/training/modules", { cache: "no-store" });
    if (res.ok) {
      const json = (await res.json()) as TrainingPayload;
      setData(json);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/training/modules", { cache: "no-store" })
      .then((r) => r.json())
      .then((json: TrainingPayload) => {
        if (active) setData(json);
      });
    return () => {
      active = false;
    };
  }, []);

  const modules = data?.modules ?? [];
  const activeMod = modules.find((m) => m.id === selectedModId) ?? modules[0];
  const activeEnrollment = data?.enrollments.find((e) => e.moduleId === activeMod?.id);

  const serverWatch = activeEnrollment?.watchPct ?? 0;
  const serverCheckpoint = activeEnrollment?.checkpointPassed ?? false;
  const watchPct = Math.max(serverWatch, activeMod ? (watchPctMap[activeMod.id] ?? 0) : 0);
  const checkpointPassed = serverCheckpoint || (activeMod ? Boolean(checkpointMap[activeMod.id]) : false);

  const needsCheckpointNow = watchPct >= 50 && !checkpointPassed;
  const quizUnlocked = watchPct >= 100 && checkpointPassed;

  // Simulated adaptive video playback timer with mid-video checkpoint pause
  useEffect(() => {
    if (!playing || !activeMod) return;
    if (needsCheckpointNow || watchPct >= 100) return;

    const timer = window.setInterval(() => {
      setWatchPctMap((prev) => {
        const current = Math.max(serverWatch, prev[activeMod.id] ?? 0);
        const next = Math.min(100, current + 10);
        if (next >= 50 && !checkpointPassed) {
          setPlaying(false);
          return { ...prev, [activeMod.id]: 50 };
        }
        if (next >= 100) {
          setPlaying(false);
          void fetch("/api/training/progress", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ moduleId: activeMod.id, watchPct: 100, checkpointPassed: true }),
          });
          return { ...prev, [activeMod.id]: 100 };
        }
        return { ...prev, [activeMod.id]: next };
      });
    }, 650);

    return () => window.clearInterval(timer);
  }, [playing, activeMod, needsCheckpointNow, watchPct, serverWatch, checkpointPassed]);

  function selectModule(modId: string) {
    setSelectedModId(modId);
    setPlaying(false);
    setQuizAnswers({});
    setQuizFeedback(null);
  }

  async function confirmCheckpoint() {
    if (!activeMod) return;
    setCheckpointMap((prev) => ({ ...prev, [activeMod.id]: true }));
    setPlaying(true);
    await fetch("/api/training/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ moduleId: activeMod.id, watchPct: Math.max(watchPct, 50), checkpointPassed: true }),
    });
  }

  function speakText(text: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = locale === "bn" ? "bn-BD" : "en-GB";
    window.speechSynthesis.speak(utter);
  }

  async function submitQuiz(e: React.FormEvent) {
    e.preventDefault();
    if (!activeMod) return;
    const answersArr = activeMod.quiz.map((_, i) => quizAnswers[i] ?? -1);
    const res = await fetch("/api/training/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        moduleId: activeMod.id,
        watchPct: 100,
        checkpointPassed: true,
        quizAnswers: answersArr,
      }),
    });
    if (res.ok) {
      const json = (await res.json()) as { quizScore: number; passedTheory: boolean; persisted: boolean };
      setQuizFeedback({ score: json.quizScore, passed: json.passedTheory, persisted: json.persisted });
      await reload();
    }
  }

  async function handlePracticalSignoff() {
    if (!activeMod) return;
    const res = await fetch("/api/training/signoff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ guardId: signoffGuardId, moduleId: activeMod.id }),
    });
    if (res.ok) {
      await reload();
    }
  }

  if (!data || !activeMod) {
    return <div className="rounded-2xl border border-ink-200 bg-white p-10 text-center text-ink-500">...</div>;
  }

  const subtitleStep = Math.min(
    activeMod.keyTakeawaysEn.length - 1,
    Math.floor((watchPct / 100) * activeMod.keyTakeawaysEn.length),
  );
  const activeSubtitle =
    locale === "bn" ? activeMod.keyTakeawaysBn[subtitleStep] : activeMod.keyTakeawaysEn[subtitleStep];

  return (
    <div className="space-y-8">
      {/* Portal Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand-200 bg-brand-50 p-5 print:hidden">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-700 text-white">
            <Icon name="graduation-cap" className="size-5" />
          </span>
          <p className="text-sm font-medium text-navy-900">
            {data.user
              ? `${d.portal.login.roles[data.user.role]}: ${locale === "bn" ? data.user.nameBn : data.user.nameEn}`
              : tp.portalNotice}
          </p>
        </div>
        <Link
          href={localePath(locale, "/portal")}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-navy-900 px-4 py-2 text-xs font-semibold text-gold-300 hover:bg-navy-800"
        >
          {tp.goPortalBtn}
          <Icon name="arrow-right" className="size-3.5" />
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: 5-Track Curriculum Sidebar */}
        <aside className="space-y-3 lg:col-span-4 print:hidden">
          <h2 className="text-lg font-bold text-navy-900">{tp.tracksTitle}</h2>
          {modules.map((mod) => {
            const enr = data.enrollments.find((e) => e.moduleId === mod.id);
            const selected = mod.id === activeMod.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => selectModule(mod.id)}
                className={`w-full rounded-2xl border p-4 text-left transition-all ${
                  selected
                    ? "border-navy-900 bg-navy-900 text-white shadow-lift"
                    : "border-ink-200 bg-white text-navy-900 hover:border-brand-300"
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className={`font-mono font-bold ${selected ? "text-gold-300" : "text-brand-700"}`}>
                    {mod.trackCode} · {localDigits(mod.durationMin, locale)} {tp.player.durationUnit}
                  </span>
                  {enr?.certificateCode ? (
                    <span className="rounded-full bg-brand-600 px-2 py-0.5 text-[0.68rem] font-bold text-white">
                      ✓ {tp.certification.certifiedBadge}
                    </span>
                  ) : enr?.remedialReason ? (
                    <span className="rounded-full bg-alert-600 px-2 py-0.5 text-[0.68rem] font-bold text-white">
                      {tp.certification.remedialBadge}
                    </span>
                  ) : enr?.theoryPassedAt ? (
                    <span className="rounded-full bg-gold-500 px-2 py-0.5 text-[0.68rem] font-bold text-navy-950">
                      {tp.quiz.passedBadge}
                    </span>
                  ) : null}
                </div>
                <p className="mt-1.5 text-sm font-bold leading-snug">
                  {locale === "bn" ? mod.titleBn : mod.titleEn}
                </p>
              </button>
            );
          })}
        </aside>

        {/* Right: Adaptive Video Lesson Player, Checkpoints, Quiz & Sign-off */}
        <div className="space-y-8 lg:col-span-8">
          <div className="overflow-hidden rounded-3xl border border-ink-200 bg-navy-950 text-white shadow-lift">
            {/* Video Stage */}
            <div className="relative flex min-h-[17rem] flex-col justify-between bg-gradient-to-br from-navy-900 via-navy-950 to-brand-950 p-6 sm:min-h-[20rem]">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="rounded-full bg-white/10 px-3 py-1 font-mono text-gold-300">
                  {activeMod.trackCode} · {quality === "360p" ? tp.player.dataSaver : tp.player.hdMode}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setQuality((q) => (q === "360p" ? "720p" : "360p"))}
                    className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 hover:bg-white/15"
                  >
                    {quality}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSubtitles((s) => !s)}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 ${
                      showSubtitles ? "border-gold-400 bg-gold-500/20 text-gold-300" : "border-white/15 bg-white/5"
                    }`}
                  >
                    <Icon name="captions" className="size-3.5" />
                    {tp.player.subtitles}
                  </button>
                </div>
              </div>

              <div className="my-auto py-4 text-center">
                <h2 className="text-xl font-bold text-white sm:text-2xl">
                  {locale === "bn" ? activeMod.titleBn : activeMod.titleEn}
                </h2>
                <p className="mx-auto mt-2 max-w-xl text-sm text-white/75">
                  {locale === "bn" ? activeMod.summaryBn : activeMod.summaryEn}
                </p>

                {needsCheckpointNow ? (
                  <div className="mx-auto mt-5 max-w-md rounded-2xl border border-gold-400 bg-navy-900/95 p-4 text-left">
                    <p className="text-xs font-bold text-gold-300">{tp.player.checkpointBadge}</p>
                    <p className="mt-1 text-sm text-white">
                      {locale === "bn" ? activeMod.checkpointQuestionBn : activeMod.checkpointQuestionEn}
                    </p>
                    <button
                      type="button"
                      onClick={confirmCheckpoint}
                      className="mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-gold-500 px-3.5 py-1.5 text-xs font-bold text-navy-950"
                    >
                      <Icon name="check" className="size-3.5" strokeWidth={2.5} />
                      {tp.player.checkpointConfirm}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-brand-600 px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-500"
                  >
                    <Icon name={playing ? "pause" : "play"} className="size-4" />
                    {playing ? tp.player.pause : tp.player.play}
                  </button>
                )}
              </div>

              {showSubtitles && activeSubtitle && (
                <div className="mx-auto max-w-xl rounded-xl bg-black/70 px-4 py-2 text-center text-sm text-gold-300">
                  {activeSubtitle}
                </div>
              )}
            </div>

            {/* Progress & Scrub-Lock Bar */}
            <div className="border-t border-white/10 bg-navy-900 px-5 py-3.5">
              <div className="flex items-center justify-between text-xs text-white/75">
                <span className="flex items-center gap-1.5">
                  <Icon name="lock" className="size-3.5 text-gold-400" />
                  {tp.player.scrubLocked}
                </span>
                <span className="font-mono font-bold text-gold-300">{localDigits(watchPct, locale)}%</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/15">
                <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${watchPct}%` }} />
              </div>
            </div>
          </div>

          {/* 1-Page SOP Takeaways */}
          <section className="rounded-2xl border border-ink-200 bg-white p-6 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-bold text-navy-900">{tp.player.takeawaysTitle}</h3>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-ink-200 px-3 py-1.5 text-xs font-semibold text-navy-900 print:hidden"
              >
                <Icon name="printer" className="size-3.5" />
                {tp.player.printSheet}
              </button>
            </div>
            <ul className="mt-4 space-y-2.5">
              {(locale === "bn" ? activeMod.keyTakeawaysBn : activeMod.keyTakeawaysEn).map((pt) => (
                <li key={pt} className="flex items-start gap-2.5 text-sm text-ink-700">
                  <Icon name="check" className="mt-0.5 size-4 shrink-0 text-brand-700" strokeWidth={2.5} />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Audio-Assisted Scenario Quiz */}
          <section className="rounded-2xl border border-ink-200 bg-white p-6 shadow-card print:hidden">
            <h3 className="text-lg font-bold text-navy-900">{tp.quiz.title}</h3>

            {!quizUnlocked ? (
              <p className="mt-3 rounded-xl border border-dashed border-ink-300 bg-paper p-5 text-sm text-ink-600">
                {tp.quiz.lockedNote}
              </p>
            ) : (
              <form onSubmit={submitQuiz} className="mt-5 space-y-6">
                {activeMod.quiz.map((q, qIdx) => {
                  const prompt = locale === "bn" ? q.promptBn : q.promptEn;
                  const opts = locale === "bn" ? q.optionsBn : q.optionsEn;
                  return (
                    <fieldset key={q.id} className="rounded-2xl border border-ink-200 bg-paper p-4">
                      <div className="flex items-start justify-between gap-3">
                        <legend className="font-semibold text-navy-900">
                          {localDigits(qIdx + 1, locale)}. {prompt}
                        </legend>
                        <button
                          type="button"
                          onClick={() => speakText(`${prompt}. ${opts.join(". ")}`)}
                          title={tp.quiz.readAloud}
                          aria-label={tp.quiz.readAloud}
                          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-brand-700 ring-1 ring-ink-200"
                        >
                          <Icon name="volume-2" className="size-3.5" />
                          {tp.quiz.readAloud}
                        </button>
                      </div>
                      <div className="mt-3 space-y-2">
                        {opts.map((opt, optIdx) => (
                          <label
                            key={opt}
                            className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded-xl bg-white px-3.5 py-2 text-sm text-ink-800 ring-1 ring-ink-200"
                          >
                            <input
                              type="radio"
                              name={`quiz-${q.id}`}
                              checked={quizAnswers[qIdx] === optIdx}
                              onChange={() => setQuizAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))}
                              className="size-4 accent-brand-700"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  );
                })}

                {quizFeedback && (
                  <div
                    role="status"
                    className={`rounded-xl p-4 text-sm font-semibold ${
                      quizFeedback.passed ? "bg-brand-50 text-brand-800" : "bg-alert-50 text-alert-700"
                    }`}
                  >
                    {tp.quiz.scoreLabel}: {localDigits(quizFeedback.score, locale)}% —{" "}
                    {quizFeedback.passed ? tp.quiz.passedBadge : tp.quiz.failedMsg}
                    {!quizFeedback.persisted && (
                      <span className="mt-1 block text-xs font-normal text-ink-600">
                        {tp.certification.noSignInHint}
                      </span>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  className="min-h-11 rounded-xl bg-brand-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"
                >
                  {tp.quiz.submitBtn}
                </button>
              </form>
            )}
          </section>

          {/* Digital Certificate / Handler Practical Field Sign-off */}
          {(activeEnrollment?.certificateCode ||
            activeEnrollment?.theoryPassedAt ||
            data.user?.role === "handler" ||
            data.user?.role === "admin") && (
            <section className="rounded-2xl bg-navy-900 p-6 text-white">
              {activeEnrollment?.certificateCode ? (
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-500 px-3 py-1 text-xs font-bold text-navy-950">
                      <Icon name="award" className="size-4" />
                      {tp.certification.certifiedBadge}
                    </span>
                    <p className="mt-2 font-mono text-lg font-bold text-white">
                      {activeEnrollment.certificateCode}
                    </p>
                  </div>
                  <span className="text-xs text-white/75">{activeEnrollment.practicalVerifiedAt}</span>
                </div>
              ) : activeEnrollment?.theoryPassedAt ? (
                <p className="text-sm text-gold-300">{tp.certification.pendingHandler}</p>
              ) : null}

              {(data.user?.role === "handler" || data.user?.role === "admin") && data.guards.length > 0 && (
                <div className="mt-4 border-t border-white/15 pt-4">
                  <h3 className="text-sm font-bold text-gold-300">{tp.certification.handlerSignoffTitle}</h3>
                  <div className="mt-3 flex flex-wrap gap-3">
                    <select
                      value={signoffGuardId}
                      onChange={(e) => setSignoffGuardId(e.target.value)}
                      className="min-h-10 rounded-xl bg-white px-3 text-sm text-navy-900"
                    >
                      {data.guards.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.badgeCode} · {locale === "bn" ? g.nameBn : g.nameEn}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={handlePracticalSignoff}
                      className="min-h-10 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-500"
                    >
                      {tp.certification.handlerSignoffBtn}
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
