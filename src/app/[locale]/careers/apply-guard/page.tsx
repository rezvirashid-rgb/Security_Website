import type { Metadata } from "next";
import { site } from "@/config/site";
import { localePath } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { localDigits } from "@/i18n/format";
import { alternates } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { GuardApplicationForm } from "@/components/forms/GuardApplicationForm";
import { PageHeader } from "@/components/sections/PageHeader";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const a = d.careersPage.apply;
  return { title: a.title, description: a.lead, alternates: alternates("/careers/apply-guard", locale) };
}

export default async function ApplyGuardPage() {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const a = d.careersPage.apply;
  const hc = d.home.careers;

  return (
    <>
      <PageHeader
        locale={locale}
        d={d}
        title={a.title}
        lead={a.lead}
        trail={[{ href: localePath(locale, "/careers"), label: d.nav.careers }]}
      />

      <section className="py-14 lg:py-20">
        <Container className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <GuardApplicationForm d={d} />
          </div>

          <aside className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border-l-4 border-alert-600 bg-alert-50 p-6">
              <p className="flex items-center gap-2 text-lg font-bold text-alert-700">
                <Icon name="triangle-alert" className="size-6 shrink-0" />
                {hc.fraudTitle}
              </p>
              <p className="mt-2 text-sm text-ink-700">{hc.fraudText}</p>
              <a
                href={site.hotline.href}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-alert-700 ring-1 ring-alert-100"
              >
                <Icon name="phone" className="size-4" />
                {hc.fraudVerify}: {site.hotline.display}
              </a>
            </div>

            <div className="rounded-2xl border border-ink-200 bg-white p-6">
              <h2 className="text-lg font-bold text-navy-900">{a.stepsTitle}</h2>
              <ol className="mt-4 space-y-3">
                {a.steps.map((step, i) => (
                  <li key={step} className="flex items-start gap-3 text-sm text-ink-700">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-700 text-xs font-bold text-white">
                      {localDigits(i + 1, locale)}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-2xl bg-navy-900 p-6 text-white">
              <h2 className="text-lg text-gold-300">{a.walkInTitle}</h2>
              <p className="mt-2 text-sm text-white/80">{a.walkInText}</p>
              <p className="mt-3 text-xs font-semibold text-gold-300">{a.walkInHours}</p>
            </div>
          </aside>
        </Container>
      </section>
    </>
  );
}
