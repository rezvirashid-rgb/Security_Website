"use client";

import { useState } from "react";
import { site } from "@/config/site";
import type { Dictionary } from "@/i18n/dictionaries";
import { Icon } from "@/components/ui/Icon";

const BD_PHONE = /^(?:\+?88)?01[3-9]\d{8}$/;

export function GuardApplicationForm({ d }: { d: Dictionary }) {
  const a = d.careersPage.apply;
  const f = a.fields;

  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [district, setDistrict] = useState("");
  const [age, setAge] = useState("");
  const [height, setHeight] = useState("");
  const [education, setEducation] = useState("");
  const [exService, setExService] = useState(f.exServiceOptions[0]);
  const [preferredArea, setPreferredArea] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refCode, setRefCode] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanedPhone = mobile.replace(/[\s-]/g, "");
    if (!name.trim() || !BD_PHONE.test(cleanedPhone) || !district.trim() || !consent) {
      setError(a.formNote);
      return;
    }
    setError(null);
    const res = await fetch("/api/forms/guard-application", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, mobile: cleanedPhone, district, age, height, education, exService, preferredArea }),
    });
    const json = (await res.json()) as { referenceId?: string };
    setRefCode(json.referenceId ?? `GRD-${Math.floor(100000 + Math.random() * 900000)}`);
  }

  if (refCode) {
    return (
      <div className="rounded-2xl border border-brand-200 bg-brand-50 p-6 sm:p-8" role="status">
        <span className="inline-flex size-11 items-center justify-center rounded-full bg-brand-700 text-white">
          <Icon name="check" className="size-6" strokeWidth={2.5} />
        </span>
        <h3 className="mt-4 text-xl font-bold text-navy-900">{a.submittedTitle}</h3>
        <p className="mt-2 text-ink-700">{a.submittedText}</p>
        <p className="mt-4 rounded-xl bg-white px-4 py-3 font-mono text-sm font-bold text-navy-900 ring-1 ring-brand-200">
          {a.refLabel}: {refCode}
        </p>
        <p className="mt-3 text-xs text-ink-600">{a.privacyNotice}</p>
        <a
          href={site.hotline.href}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-alert-600 px-5 py-3 text-sm font-semibold text-white"
        >
          <Icon name="phone" className="size-4" />
          {d.cta.hotline}: {site.hotline.display}
        </a>
      </div>
    );
  }

  const inputClass =
    "mt-1.5 w-full min-h-11 rounded-xl border border-ink-300 bg-white px-3.5 py-2.5 text-base text-ink-900 focus:border-brand-700 focus:outline-none";

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-ink-200 bg-white p-6 shadow-card sm:p-8">
      <div>
        <h2 className="text-xl font-bold text-navy-900">{a.formTitle}</h2>
        <p className="mt-1.5 rounded-lg bg-paper px-3 py-2 text-xs text-ink-600">{a.formNote}</p>
      </div>

      {error && (
        <p className="rounded-xl border border-alert-100 bg-alert-50 px-4 py-3 text-sm text-alert-700" role="alert">
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold text-navy-900">
          {f.name} *
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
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

        <label className="block text-sm font-semibold text-navy-900">
          {f.district} *
          <input
            type="text"
            required
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className={inputClass}
          />
        </label>

        <label className="block text-sm font-semibold text-navy-900">
          {f.age}
          <input
            type="number"
            min={18}
            max={45}
            value={age}
            onChange={(e) => setAge(e.target.value)}
            className={inputClass}
          />
        </label>

        <label className="block text-sm font-semibold text-navy-900">
          {f.height}
          <input
            type="text"
            value={height}
            onChange={(e) => setHeight(e.target.value)}
            className={inputClass}
          />
        </label>

        <label className="block text-sm font-semibold text-navy-900">
          {f.education}
          <input
            type="text"
            value={education}
            onChange={(e) => setEducation(e.target.value)}
            className={inputClass}
          />
        </label>

        <label className="block text-sm font-semibold text-navy-900">
          {f.exService}
          <select value={exService} onChange={(e) => setExService(e.target.value)} className={inputClass}>
            {f.exServiceOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-semibold text-navy-900">
          {f.preferredArea}
          <input
            type="text"
            value={preferredArea}
            onChange={(e) => setPreferredArea(e.target.value)}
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
        {f.submit}
        <Icon name="arrow-right" className="size-4" />
      </button>
    </form>
  );
}
