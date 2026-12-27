import type { Metadata } from "next";
import { site } from "@/config/site";
import { localePath } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { localDigits } from "@/i18n/format";
import { alternates } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { CTABand } from "@/components/sections/CTABand";
import { PageHeader } from "@/components/sections/PageHeader";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const l = d.aboutPage.licences;
  return { title: l.title, description: l.lead, alternates: alternates("/about/licences", locale) };
}

export default async function LicencesPage() {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const l = d.aboutPage.licences;
  const numbers = [site.licences.moha, site.licences.trade, site.licences.tin, site.licences.bin];

  return (
    <>
      <PageHeader
        locale={locale}
        d={d}
        title={l.title}
        lead={l.lead}
        trail={[{ href: localePath(locale, "/about"), label: d.nav.about }]}
      />

      <section className="py-16 lg:py-20">
        <Container className="space-y-12">
          <div className="rounded-xl border border-gold-500/40 bg-gold-300/15 p-4 text-sm text-ink-700">
            {l.note}
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {l.items.map((item, idx) => (
              <div key={item.label} className="rounded-2xl border border-ink-200 bg-white p-6 shadow-card">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-navy-900">{item.label}</h2>
                    <p className="mt-1 text-sm text-ink-600">{item.authority}</p>
                  </div>
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                    <Icon name="award" className="size-5" />
                  </span>
                </div>
                <p className="mt-4 font-mono text-base font-semibold text-navy-900">{numbers[idx] ?? "XXXX"}</p>
                <p className="mt-1 text-xs text-ink-500">{item.status}</p>
              </div>
            ))}
          </div>

          <div className="rounded-3xl bg-navy-900 p-7 text-white sm:p-10">
            <h2 className="text-2xl text-gold-300">{l.vettingTitle}</h2>
            <p className="mt-2 max-w-3xl text-white/80">{l.vettingText}</p>
            <ol className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {l.vettingSteps.map((step, i) => (
                <li key={step} className="flex items-start gap-3 rounded-xl border border-white/10 bg-navy-950/60 p-4">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-gold-500 text-xs font-bold text-navy-950">
                    {localDigits(i + 1, locale)}
                  </span>
                  <span className="text-sm text-white/90">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      <CTABand locale={locale} d={d} />
    </>
  );
}
