import type { Metadata } from "next";
import { bangladeshLocations } from "@/data/locations";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { localDigits } from "@/i18n/format";
import { alternates } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { CTABand } from "@/components/sections/CTABand";
import { PageHeader } from "@/components/sections/PageHeader";
import { Bangladesh3DMap } from "@/components/three/Bangladesh3DMap";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const cm = d.threeD.coverageMap;
  return { title: cm.pageTitle, description: cm.pageLead, alternates: alternates("/coverage", locale) };
}

export default async function CoveragePage() {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const cm = d.threeD.coverageMap;
  const c = d.home.coverage;

  return (
    <>
      <PageHeader locale={locale} d={d} title={cm.pageTitle} lead={cm.pageLead} />

      <section className="py-12 lg:py-16">
        <Container className="space-y-12">
          <Bangladesh3DMap locale={locale} d={d} />

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {bangladeshLocations.map((div) => (
              <article key={div.key} className="rounded-2xl border border-ink-200 bg-white p-5 shadow-card">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-navy-900">{div[locale]}</h2>
                  <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                    {localDigits(div.districts.length, locale)}
                    {c.districts}
                  </span>
                </div>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {div.districts.map((dist) => (
                    <li key={dist.key} className="rounded-md bg-paper px-2 py-0.5 text-xs text-ink-700">
                      {dist[locale]}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <CTABand locale={locale} d={d} />
    </>
  );
}
