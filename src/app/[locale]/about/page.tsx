import type { Metadata } from "next";
import Link from "next/link";
import { localePath } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { alternates } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { CTABand } from "@/components/sections/CTABand";
import { LeadershipMessage } from "@/components/sections/LeadershipMessage";
import { PageHeader } from "@/components/sections/PageHeader";
import { TrustStrip } from "@/components/sections/TrustStrip";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const a = d.aboutPage.overview;
  return { title: a.title, description: a.lead, alternates: alternates("/about", locale) };
}

export default async function AboutPage() {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const a = d.aboutPage.overview;

  return (
    <>
      <PageHeader locale={locale} d={d} title={a.title} lead={a.lead} />
      <TrustStrip locale={locale} d={d} />

      <section className="py-16 lg:py-20">
        <Container className="grid gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <h2 className="text-2xl text-navy-900 sm:text-3xl">{a.storyTitle}</h2>
            {a.story.map((p) => (
              <p key={p} className="text-lg text-ink-700">
                {p}
              </p>
            ))}
          </div>

          <div className="space-y-4 lg:col-span-5">
            <h2 className="text-xl text-navy-900">{a.valuesTitle}</h2>
            <ul className="grid gap-4">
              {a.values.map((v) => (
                <li key={v.title} className="rounded-2xl border border-ink-200 bg-white p-5 shadow-card">
                  <h3 className="flex items-center gap-2 text-base font-bold text-navy-900">
                    <Icon name="shield-check" className="size-5 text-brand-700" />
                    {v.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-ink-600">{v.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <LeadershipMessage locale={locale} d={d} />

      <section className="py-16 lg:py-20">
        <Container>
          <h2 className="mb-6 text-2xl text-navy-900">{a.linksTitle}</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {a.links.map((item) => (
              <Link
                key={item.path}
                href={localePath(locale, item.path)}
                className="group flex flex-col rounded-2xl border border-ink-200 bg-white p-6 shadow-card transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lift"
              >
                <h3 className="text-lg font-bold text-navy-900 group-hover:text-brand-700">{item.label}</h3>
                <p className="mt-2 flex-1 text-sm text-ink-600">{item.desc}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
                  {d.cta.learnMore}
                  <Icon name="arrow-right" className="size-4" />
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <CTABand locale={locale} d={d} />
    </>
  );
}
