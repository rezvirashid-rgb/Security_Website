"use client";

import { useState } from "react";
import { site } from "@/config/site";
import type { Dictionary } from "@/i18n/dictionaries";
import { Icon } from "@/components/ui/Icon";

export function ContactForm({ d }: { d: Dictionary }) {
  const c = d.contactPage;
  const f = c.fields;

  const [name, setName] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [mobile, setMobile] = useState("");
  const [topic, setTopic] = useState(f.topics[0]);
  const [message, setMessage] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [refId, setRefId] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/forms/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, organisation, mobile, topic, message, consent, website }),
    });
    const json = (await res.json()) as { ok?: boolean; referenceId?: string; error?: string };
    if (!res.ok) {
      setError(json.error ?? f.mobile);
      return;
    }
    setRefId(json.referenceId ?? "CNT-OK");
  }

  if (refId) {
    return (
      <div className="rounded-2xl border border-brand-200 bg-brand-50 p-6 sm:p-8" role="status">
        <span className="inline-flex size-11 items-center justify-center rounded-full bg-brand-700 text-white">
          <Icon name="check" className="size-6" strokeWidth={2.5} />
        </span>
        <h2 className="mt-4 text-xl font-bold text-navy-900">{c.sentTitle}</h2>
        <p className="mt-2 text-ink-700">{c.sentText}</p>
        <p className="mt-4 rounded-xl bg-white px-4 py-3 font-mono text-sm font-bold text-navy-900 ring-1 ring-brand-200">
          {c.refLabel}: {refId}
        </p>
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
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-ink-200 bg-white p-6 shadow-card sm:p-8">
      <h2 className="text-xl font-bold text-navy-900">{c.formTitle}</h2>

      {error && (
        <p className="rounded-xl bg-alert-50 px-4 py-3 text-sm text-alert-700" role="alert">
          {error}
        </p>
      )}

      {/* Honeypot */}
      <input type="text" value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" />

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold text-navy-900">
          {f.name} *
          <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        </label>
        <label className="text-sm font-semibold text-navy-900">
          {f.organisation}
          <input type="text" value={organisation} onChange={(e) => setOrganisation(e.target.value)} className={inputClass} />
        </label>
        <label className="text-sm font-semibold text-navy-900">
          {f.mobile} *
          <input type="tel" required placeholder="01XXXXXXXXX" value={mobile} onChange={(e) => setMobile(e.target.value)} className={inputClass} />
        </label>
        <label className="text-sm font-semibold text-navy-900">
          {f.topic}
          <select value={topic} onChange={(e) => setTopic(e.target.value)} className={inputClass}>
            {f.topics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="block text-sm font-semibold text-navy-900">
        {f.message} *
        <textarea rows={4} required value={message} onChange={(e) => setMessage(e.target.value)} className={inputClass} />
      </label>

      <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm text-ink-700">
        <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 size-5 shrink-0 accent-brand-700" />
        <span>{f.consent}</span>
      </label>

      <button type="submit" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-brand-700 px-6 py-3 text-base font-semibold text-white hover:bg-brand-800">
        {f.submit}
        <Icon name="arrow-right" className="size-4" />
      </button>
    </form>
  );
}
