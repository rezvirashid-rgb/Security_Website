"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { site } from "@/config/site";
import { bangladeshLocations } from "@/data/locations";
import { localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { formatNumber, localDigits } from "@/i18n/format";
import {
  calculateDeploymentPlan,
  type CoverageWindow,
  type ShiftModel,
  type SiteType,
} from "@/lib/decision-engine";
import { Icon } from "@/components/ui/Icon";

const BD_PHONE = /^(?:\+?88)?01[3-9]\d{8}$/;

export function SmartQuoteCalculator({ locale, d }: { locale: Locale; d: Dictionary }) {
  const q = d.decisionEngine.quotePage;
  const f = q.fields;
  const out = q.output;

  const [siteType, setSiteType] = useState<SiteType>("rmg");
  const [gates, setGates] = useState(2);
  const [floorsOrSize, setFloorsOrSize] = useState(4);
  const [coverageWindow, setCoverageWindow] = useState<CoverageWindow>("24x7");
  const [shiftModel, setShiftModel] = useState<ShiftModel>("8h");
  const [femaleSearchNeeded, setFemaleSearchNeeded] = useState(true);
  const [bilingualReception, setBilingualReception] = useState(false);
  const [fireWatchCertified, setFireWatchCertified] = useState(true);

  const [divisionKey, setDivisionKey] = useState<string>("dhaka");
  const [districtKey, setDistrictKey] = useState<string>("gazipur");
  const [thanaName, setThanaName] = useState<string>(
    bangladeshLocations[0].districts[1].thanas[0][locale],
  );

  const [orgName, setOrgName] = useState("");
  const [contactName, setContactName] = useState("");
  const [mobile, setMobile] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const activeDivision = useMemo(
    () => bangladeshLocations.find((div) => div.key === divisionKey) ?? bangladeshLocations[0],
    [divisionKey],
  );

  const activeDistrict = useMemo(
    () => activeDivision.districts.find((dist) => dist.key === districtKey) ?? activeDivision.districts[0],
    [activeDivision, districtKey],
  );

  const plan = useMemo(
    () =>
      calculateDeploymentPlan({
        siteType,
        gates,
        floorsOrSize,
        shiftModel,
        coverageWindow,
        femaleSearchNeeded,
        bilingualReception,
        fireWatchCertified,
        divisionKey,
      }),
    [
      siteType,
      gates,
      floorsOrSize,
      shiftModel,
      coverageWindow,
      femaleSearchNeeded,
      bilingualReception,
      fireWatchCertified,
      divisionKey,
    ],
  );

  function applyPreset(preset: "rmgAudit" | "eidSurge" | "corporateTower" | "apartment247") {
    if (preset === "rmgAudit") {
      setSiteType("rmg");
      setGates(2);
      setFloorsOrSize(5);
      setCoverageWindow("24x7");
      setShiftModel("8h");
      setFemaleSearchNeeded(true);
      setBilingualReception(false);
      setFireWatchCertified(true);
    } else if (preset === "eidSurge") {
      setSiteType("rmg");
      setGates(2);
      setFloorsOrSize(4);
      setCoverageWindow("eid-surge");
      setShiftModel("12h");
      setFemaleSearchNeeded(false);
      setBilingualReception(false);
      setFireWatchCertified(true);
    } else if (preset === "corporateTower") {
      setSiteType("corporate");
      setGates(1);
      setFloorsOrSize(8);
      setCoverageWindow("24x7");
      setShiftModel("8h");
      setFemaleSearchNeeded(false);
      setBilingualReception(true);
      setFireWatchCertified(true);
    } else {
      setSiteType("residential");
      setGates(1);
      setFloorsOrSize(6);
      setCoverageWindow("24x7");
      setShiftModel("12h");
      setFemaleSearchNeeded(false);
      setBilingualReception(false);
      setFireWatchCertified(false);
    }
  }

  function handleDivisionChange(nextDivKey: string) {
    setDivisionKey(nextDivKey);
    const nextDiv = bangladeshLocations.find((x) => x.key === nextDivKey) ?? bangladeshLocations[0];
    const nextDist = nextDiv.districts[0];
    setDistrictKey(nextDist.key);
    setThanaName(nextDist.thanas[0][locale]);
  }

  function handleDistrictChange(nextDistKey: string) {
    setDistrictKey(nextDistKey);
    const nextDist = activeDivision.districts.find((x) => x.key === nextDistKey) ?? activeDivision.districts[0];
    setThanaName(nextDist.thanas[0][locale]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = mobile.replace(/[\s-]/g, "");
    if (!orgName.trim() || !contactName.trim() || !BD_PHONE.test(cleaned) || !consent) {
      setError(f.mobile);
      return;
    }
    setError(null);
    const res = await fetch("/api/forms/quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orgName, contactName, mobile: cleaned, siteType, totalGuards: plan.totalGuards }),
    });
    const json = (await res.json()) as { referenceId?: string };
    setSubmittedRef(json.referenceId ?? `PLN-${Math.floor(100000 + Math.random() * 900000)}`);
  }

  const whatsappSummary = useMemo(() => {
    const text = [
      `${out.badge}: ${f.siteTypes[siteType]}`,
      `${out.totalGuards}: ${plan.totalGuards}`,
      `${f.shiftModel}: ${plan.shiftsPerDay}× (${shiftModel})`,
      `${f.division}: ${activeDivision[locale]} / ${activeDistrict[locale]} / ${thanaName}`,
      `${out.budgetTitle}: BDT ${plan.minMonthlyBdt.toLocaleString("en-IN")} - ${plan.maxMonthlyBdt.toLocaleString("en-IN")}`,
    ].join("\n");
    return `${site.whatsapp}?text=${encodeURIComponent(text)}`;
  }, [out, f, siteType, plan, shiftModel, activeDivision, activeDistrict, thanaName, locale]);

  const inputClass =
    "mt-1.5 w-full min-h-11 rounded-xl border border-ink-300 bg-white px-3.5 py-2.5 text-base text-ink-900 focus:border-brand-700 focus:outline-none";

  return (
    <div className="space-y-8">
      {/* Smart Presets */}
      <div className="rounded-2xl border border-ink-200 bg-white p-5 print:hidden">
        <p className="mb-3 flex items-center gap-2 text-sm font-bold text-navy-900">
          <Icon name="sliders-horizontal" className="size-4 text-brand-700" />
          {q.presetsLabel}
        </p>
        <div className="flex flex-wrap gap-2.5">
          {(["rmgAudit", "eidSurge", "corporateTower", "apartment247"] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => applyPreset(key)}
              className="min-h-10 rounded-full border border-brand-200 bg-brand-50 px-4 py-1.5 text-sm font-semibold text-brand-800 transition-colors hover:bg-brand-700 hover:text-white"
            >
              {q.presets[key]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Left: Configuration & Survey Form */}
        <form onSubmit={handleSubmit} className="space-y-8 lg:col-span-7 print:hidden">
          <section className="space-y-4 rounded-2xl border border-ink-200 bg-white p-6 shadow-card">
            <h2 className="text-lg font-bold text-navy-900">{q.steps.site}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold text-navy-900 sm:col-span-2">
                {f.siteType}
                <select
                  value={siteType}
                  onChange={(e) => setSiteType(e.target.value as SiteType)}
                  className={inputClass}
                >
                  {(Object.keys(f.siteTypes) as SiteType[]).map((key) => (
                    <option key={key} value={key}>
                      {f.siteTypes[key]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm font-semibold text-navy-900">
                {f.gates} ({localDigits(gates, locale)})
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={gates}
                  onChange={(e) => setGates(Number(e.target.value))}
                  className="mt-3 w-full accent-brand-700"
                />
              </label>

              <label className="block text-sm font-semibold text-navy-900">
                {f.floorsOrSize} ({localDigits(floorsOrSize, locale)})
                <input
                  type="range"
                  min={1}
                  max={20}
                  value={floorsOrSize}
                  onChange={(e) => setFloorsOrSize(Number(e.target.value))}
                  className="mt-3 w-full accent-brand-700"
                />
              </label>
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border border-ink-200 bg-white p-6 shadow-card">
            <h2 className="text-lg font-bold text-navy-900">{q.steps.schedule}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold text-navy-900">
                {f.coverageWindow}
                <select
                  value={coverageWindow}
                  onChange={(e) => setCoverageWindow(e.target.value as CoverageWindow)}
                  className={inputClass}
                >
                  {(Object.keys(f.coverageWindows) as CoverageWindow[]).map((key) => (
                    <option key={key} value={key}>
                      {f.coverageWindows[key]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm font-semibold text-navy-900">
                {f.shiftModel}
                <select
                  value={shiftModel}
                  onChange={(e) => setShiftModel(e.target.value as ShiftModel)}
                  className={inputClass}
                >
                  {(Object.keys(f.shiftModels) as ShiftModel[]).map((key) => (
                    <option key={key} value={key}>
                      {f.shiftModels[key]}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="space-y-2.5 pt-2">
              <label className="flex min-h-10 cursor-pointer items-start gap-3 text-sm text-ink-700">
                <input
                  type="checkbox"
                  checked={femaleSearchNeeded || siteType === "rmg"}
                  disabled={siteType === "rmg"}
                  onChange={(e) => setFemaleSearchNeeded(e.target.checked)}
                  className="mt-1 size-5 shrink-0 accent-brand-700"
                />
                <span>{f.femaleSearch}</span>
              </label>

              <label className="flex min-h-10 cursor-pointer items-start gap-3 text-sm text-ink-700">
                <input
                  type="checkbox"
                  checked={bilingualReception}
                  onChange={(e) => setBilingualReception(e.target.checked)}
                  className="mt-1 size-5 shrink-0 accent-brand-700"
                />
                <span>{f.bilingualReception}</span>
              </label>

              <label className="flex min-h-10 cursor-pointer items-start gap-3 text-sm text-ink-700">
                <input
                  type="checkbox"
                  checked={fireWatchCertified || siteType === "rmg"}
                  disabled={siteType === "rmg"}
                  onChange={(e) => setFireWatchCertified(e.target.checked)}
                  className="mt-1 size-5 shrink-0 accent-brand-700"
                />
                <span>{f.fireWatch}</span>
              </label>
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border border-ink-200 bg-white p-6 shadow-card">
            <h2 className="text-lg font-bold text-navy-900">{q.steps.location}</h2>

            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block text-sm font-semibold text-navy-900">
                {f.division}
                <select
                  value={divisionKey}
                  onChange={(e) => handleDivisionChange(e.target.value)}
                  className={inputClass}
                >
                  {bangladeshLocations.map((div) => (
                    <option key={div.key} value={div.key}>
                      {div[locale]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm font-semibold text-navy-900">
                {f.district}
                <select
                  value={activeDistrict.key}
                  onChange={(e) => handleDistrictChange(e.target.value)}
                  className={inputClass}
                >
                  {activeDivision.districts.map((dist) => (
                    <option key={dist.key} value={dist.key}>
                      {dist[locale]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm font-semibold text-navy-900">
                {f.thana}
                <select
                  value={thanaName}
                  onChange={(e) => setThanaName(e.target.value)}
                  className={inputClass}
                >
                  {activeDistrict.thanas.map((th) => (
                    <option key={th.en} value={th[locale]}>
                      {th[locale]}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {submittedRef ? (
              <div className="rounded-2xl border border-brand-200 bg-brand-50 p-6" role="status">
                <h3 className="text-lg font-bold text-navy-900">{out.surveyDoneTitle}</h3>
                <p className="mt-1.5 text-sm text-ink-700">{out.surveyDoneText}</p>
                <p className="mt-3 font-mono text-sm font-bold text-brand-800">
                  {out.refLabel}: {submittedRef}
                </p>
              </div>
            ) : (
              <>
                {error && (
                  <p className="rounded-xl bg-alert-50 px-4 py-3 text-sm text-alert-700" role="alert">
                    {error}
                  </p>
                )}
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-semibold text-navy-900 sm:col-span-2">
                    {f.orgName} *
                    <input
                      type="text"
                      required
                      value={orgName}
                      onChange={(e) => setOrgName(e.target.value)}
                      className={inputClass}
                    />
                  </label>
                  <label className="block text-sm font-semibold text-navy-900">
                    {f.contactName} *
                    <input
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      className={inputClass}
                    />
                  </label>
                  <label className="block text-sm font-semibold text-navy-900">
                    {f.mobile} *
                    <input
                      type="tel"
                      inputMode="tel"
                      required
                      placeholder="01XXXXXXXXX"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      className={inputClass}
                    />
                  </label>
                </div>

                <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm text-ink-700">
                  <input
                    type="checkbox"
                    required
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-1 size-5 shrink-0 accent-brand-700"
                  />
                  <span>{f.consent}</span>
                </label>

                <button
                  type="submit"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-700 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-brand-800 sm:w-auto"
                >
                  {f.submitSurvey}
                  <Icon name="arrow-right" className="size-4" />
                </button>
              </>
            )}
          </section>
        </form>

        {/* Right: Live Smart Deployment Blueprint */}
        <aside className="lg:col-span-5">
          <div className="space-y-6 lg:sticky lg:top-28">
            <div className="relative isolate overflow-hidden rounded-3xl bg-navy-900 p-6 text-white shadow-lift sm:p-8">
              <div className="bg-jamdani absolute inset-0 -z-10 opacity-[0.07]" />
              <p className="inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-gold-500/10 px-3 py-1 text-xs font-semibold text-gold-300">
                <Icon name="shield-check" className="size-3.5" />
                {out.badge}
              </p>

              <div className="mt-5 flex items-baseline gap-2">
                <span className="text-5xl font-bold text-gold-400">{localDigits(plan.totalGuards, locale)}</span>
                <span className="text-base text-white/80">{out.guardsUnit}</span>
              </div>
              <p className="mt-1 text-sm text-white/70">
                {f.siteTypes[siteType]} · {activeDistrict[locale]} ({thanaName})
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-white/10 bg-navy-950/60 p-4 text-sm">
                <div>
                  <span className="block text-xs text-white/60">{out.perShift}</span>
                  <strong className="text-lg text-white">{localDigits(plan.guardsPerShift, locale)}</strong>
                </div>
                <div>
                  <span className="block text-xs text-white/60">{out.shiftsPerDay}</span>
                  <strong className="text-lg text-white">{localDigits(plan.shiftsPerDay, locale)}</strong>
                </div>
              </div>

              <div className="mt-5">
                <h3 className="text-sm font-semibold text-gold-300">{out.breakdownTitle}</h3>
                <dl className="mt-2.5 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-white/75">{out.gate}</dt>
                    <dd className="font-semibold">{localDigits(plan.breakdown.gateGuards, locale)}</dd>
                  </div>
                  {plan.breakdown.patrolGuards > 0 && (
                    <div className="flex justify-between">
                      <dt className="text-white/75">{out.patrol}</dt>
                      <dd className="font-semibold">{localDigits(plan.breakdown.patrolGuards, locale)}</dd>
                    </div>
                  )}
                  {plan.breakdown.receptionGuards > 0 && (
                    <div className="flex justify-between">
                      <dt className="text-white/75">{out.reception}</dt>
                      <dd className="font-semibold">{localDigits(plan.breakdown.receptionGuards, locale)}</dd>
                    </div>
                  )}
                  {plan.breakdown.femaleGuards > 0 && (
                    <div className="flex justify-between">
                      <dt className="text-white/75">{out.female}</dt>
                      <dd className="font-semibold">{localDigits(plan.breakdown.femaleGuards, locale)}</dd>
                    </div>
                  )}
                  {plan.breakdown.reliefGuards > 0 && (
                    <div className="flex justify-between">
                      <dt className="text-white/75">{out.relief}</dt>
                      <dd className="font-semibold">{localDigits(plan.breakdown.reliefGuards, locale)}</dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="mt-5 border-t border-white/10 pt-4 text-sm">
                <span className="block text-xs text-white/60">{out.supervision}</span>
                <p className="mt-1 font-medium text-white">
                  {plan.inspectionCadence === "onsite-daily"
                    ? `${localDigits(plan.dedicatedSupervisors, locale)} ${out.onsiteDaily}`
                    : plan.inspectionCadence === "field-4x-week"
                      ? out.field4x
                      : out.field2x}
                </p>
              </div>

              <div className="mt-5 rounded-2xl border border-gold-500/30 bg-gold-500/10 p-4">
                <span className="block text-xs text-gold-300">{out.budgetTitle}</span>
                <p className="mt-1 text-xl font-bold text-white">
                  ৳ {formatNumber(plan.minMonthlyBdt, locale)} – ৳ {formatNumber(plan.maxMonthlyBdt, locale)}
                </p>
                <p className="mt-1.5 text-xs text-white/75">{out.budgetNote}</p>
              </div>

              <p className="mt-4 rounded-xl bg-white/10 p-3 text-xs text-white/90">
                {out.advisories[plan.shiftAdvisory]}
              </p>

              {plan.complianceTags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {plan.complianceTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-brand-700/80 px-2.5 py-1 text-xs font-medium text-white"
                    >
                      ✓ {out.tags[tag]}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-6 grid gap-3 print:hidden">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 transition-colors hover:bg-paper"
                >
                  <Icon name="printer" className="size-4" />
                  {out.printBtn}
                </button>
                <a
                  href={whatsappSummary}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#128C7E] px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-95"
                >
                  <Icon name="message-circle" className="size-4" />
                  {out.whatsappBtn}
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-ink-200 bg-white p-5 print:hidden">
              <h3 className="text-sm font-bold text-navy-900">{q.otherToolsTitle}</h3>
              <div className="mt-3 grid gap-2.5">
                <Link
                  href={localePath(locale, "/tools/risk-audit")}
                  className="flex items-center justify-between rounded-xl border border-ink-200 bg-paper px-4 py-3 text-sm font-semibold text-navy-900 hover:border-brand-300"
                >
                  <span className="flex items-center gap-2">
                    <Icon name="shield-alert" className="size-4 text-brand-700" />
                    {q.riskAuditLink}
                  </span>
                  <Icon name="arrow-right" className="size-4 text-brand-700" />
                </Link>
                <Link
                  href={localePath(locale, "/verify")}
                  className="flex items-center justify-between rounded-xl border border-ink-200 bg-paper px-4 py-3 text-sm font-semibold text-navy-900 hover:border-brand-300"
                >
                  <span className="flex items-center gap-2">
                    <Icon name="qr-code" className="size-4 text-brand-700" />
                    {q.verifyLink}
                  </span>
                  <Icon name="arrow-right" className="size-4 text-brand-700" />
                </Link>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
