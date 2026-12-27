import type { Metadata } from "next";
import Link from "next/link";
import { industries } from "@/data/catalog";
import { localePath } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { alternates } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { CTABand } from "@/components/sections/CTABand";
import { PageHeader } from "@/components/sections/PageHeader";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const hub = d.industriesPage.hub;
  return { title: hub.title, description: hub.lead, alternates: alternates("/industries", locale) };
}

export default async function IndustriesPage() {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const hub = d.industriesPage.hub;

  return (
    <>
      <PageHeader locale={locale} d={d} title={hub.title} lead={hub.lead} />

      <section className="py-16 lg:py-20">
        <Container>
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {industries.map((ind) => {
              const item = d.industriesPage.items[ind.slug];
              return (
                <li key={ind.slug}>
                  <Link
                    href={localePath(locale, `/industries/${ind.slug}`)}
                    className="group flex h-full flex-col rounded-2xl border border-ink-200 bg-white p-6 shadow-card transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lift"
                  >
                    <span className="grid size-12 place-items-center rounded-xl bg-brand-50 text-brand-700 transition-colors group-hover:bg-navy-900 group-hover:text-gold-400">
                      <Icon name={ind.icon} className="size-6" />
                    </span>
                    <h2 className="mt-5 text-xl text-navy-900">{item.title}</h2>
                    <p className="mt-2 flex-1 text-[0.95rem] text-ink-600">{item.summary}</p>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 group-hover:gap-2.5">
                      {d.cta.learnMore}
                      <Icon name="arrow-right" className="size-4" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-12 rounded-2xl border border-ink-200 bg-white p-7 sm:p-9">
            <h2 className="text-xl text-navy-900">{hub.whyTitle}</h2>
            <p className="mt-2 max-w-3xl text-ink-700">{hub.whyText}</p>
          </div>
        </Container>
      </section>

      <CTABand locale={locale} d={d} />
    </>
  );
}
