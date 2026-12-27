import type { Metadata } from "next";
import Link from "next/link";
import { newsSlugs } from "@/data/catalog";
import { localePath } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { alternates } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { CTABand } from "@/components/sections/CTABand";
import { PageHeader } from "@/components/sections/PageHeader";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const n = d.newsPage;
  return { title: n.title, description: n.lead, alternates: alternates("/news", locale) };
}

export default async function NewsPage() {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const n = d.newsPage;

  return (
    <>
      <PageHeader locale={locale} d={d} title={n.title} lead={n.lead} />

      <section className="py-16 lg:py-20">
        <Container className="space-y-8">
          <p className="rounded-xl border border-gold-500/40 bg-gold-300/15 p-4 text-sm text-ink-700">
            {n.sampleNotice}
          </p>

          <div className="grid gap-6 md:grid-cols-2">
            {newsSlugs.map((slug) => {
              const item = n.items[slug];
              return (
                <Link
                  key={slug}
                  href={localePath(locale, `/news/${slug}`)}
                  className="group flex flex-col rounded-2xl border border-ink-200 bg-white p-6 shadow-card transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lift"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-brand-50 px-3 py-1 font-semibold text-brand-700">{item.category}</span>
                    <span className="text-ink-500">{item.date}</span>
                  </div>
                  <h2 className="mt-4 text-xl font-bold text-navy-900 group-hover:text-brand-700">{item.title}</h2>
                  <p className="mt-2 flex-1 text-sm text-ink-600">{item.summary}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
                    {n.readMore}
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
