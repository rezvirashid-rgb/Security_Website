import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { caseStudySlugs, type CaseStudySlug } from "@/data/catalog";
import { localePath } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { alternates } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { CTABand } from "@/components/sections/CTABand";
import { PageHeader } from "@/components/sections/PageHeader";

export const instant = false;

const isCaseStudySlug = (v: string): v is CaseStudySlug => (caseStudySlugs as readonly string[]).includes(v);

export async function generateStaticParams() {
  return caseStudySlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/case-studies/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  if (!isCaseStudySlug(slug)) return {};
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const cs = d.clientsPage.caseStudies[slug];
  return { title: cs.title, description: cs.summary, alternates: alternates(`/case-studies/${slug}`, locale) };
}

export default async function CaseStudyPage({ params }: PageProps<"/[locale]/case-studies/[slug]">) {
  const { slug } = await params;
  if (!isCaseStudySlug(slug)) notFound();
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const cs = d.clientsPage.caseStudies[slug];

  return (
    <>
      <PageHeader
        locale={locale}
        d={d}
        title={cs.title}
        lead={cs.summary}
        trail={[{ href: localePath(locale, "/clients"), label: d.footer.clients }]}
      />

      <section className="py-16 lg:py-20">
        <Container className="max-w-4xl space-y-8">
          <div className="rounded-xl border border-gold-500/40 bg-gold-300/15 p-4 text-sm text-ink-700">
            {cs.disclaimer}
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-ink-200 bg-white p-6">
              <p className="text-xs font-semibold text-alert-600">{cs.sector}</p>
              <p className="mt-2 text-ink-700">{cs.challenge}</p>
            </div>
            <div className="rounded-2xl border border-ink-200 bg-white p-6">
              <p className="text-xs font-semibold text-brand-700">{cs.location}</p>
              <p className="mt-2 text-ink-700">{cs.solution}</p>
            </div>
          </div>

          <div className="rounded-2xl bg-navy-900 p-7 text-white">
            <ul className="grid gap-3">
              {cs.outcomes.map((out) => (
                <li key={out} className="flex items-start gap-3">
                  <Icon name="check" className="mt-1 size-5 shrink-0 text-gold-400" strokeWidth={2.5} />
                  <span>{out}</span>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <CTABand locale={locale} d={d} />
    </>
  );
}
