import type { Metadata } from "next";
import Link from "next/link";
import { caseStudySlugs } from "@/data/catalog";
import { localePath } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { alternates } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { CTABand } from "@/components/sections/CTABand";
import { ClientsSection } from "@/components/sections/ClientsSection";
import { PageHeader } from "@/components/sections/PageHeader";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const c = d.clientsPage;
  return { title: c.title, description: c.lead, alternates: alternates("/clients", locale) };
}

export default async function ClientsPage() {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const c = d.clientsPage;

  return (
    <>
      <PageHeader locale={locale} d={d} title={c.title} lead={c.lead} />

      <ClientsSection d={d} />

      <section className="bg-white py-16 lg:py-20" aria-labelledby="case-studies-heading">
        <Container>
          <h2 id="case-studies-heading" className="text-2xl text-navy-900 sm:text-3xl">
            {c.caseStudiesTitle}
          </h2>
          <p className="mt-2 max-w-2xl text-ink-600">{c.caseStudiesLead}</p>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {caseStudySlugs.map((slug) => {
              const cs = c.caseStudies[slug];
              return (
                <Link
                  key={slug}
                  href={localePath(locale, `/case-studies/${slug}`)}
                  className="group flex flex-col rounded-2xl border border-ink-200 bg-paper p-6 transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lift"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-brand-700">
                    <span className="rounded-full bg-brand-50 px-3 py-1">{cs.sector}</span>
                    <span className="text-ink-500">{cs.location}</span>
                  </div>
                  <h3 className="mt-4 text-xl font-bold text-navy-900 group-hover:text-brand-700">{cs.title}</h3>
                  <p className="mt-2 flex-1 text-sm text-ink-600">{cs.summary}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
                    {c.readCase}
                    <Icon name="arrow-right" className="size-4" />
                  </span>
                </Link>
              );
            })}
          </div>
        </Container>
      </section>

      <CTABand locale={locale} d={d} />
    </>
  );
}
