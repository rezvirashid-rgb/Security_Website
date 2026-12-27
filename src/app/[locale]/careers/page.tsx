import type { Metadata } from "next";
import { site } from "@/config/site";
import { localePath } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { alternates } from "@/lib/seo";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { CareersTeaser } from "@/components/sections/CareersTeaser";
import { PageHeader } from "@/components/sections/PageHeader";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const c = d.careersPage.hub;
  return { title: c.title, description: c.lead, alternates: alternates("/careers", locale) };
}

export default async function CareersPage() {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const c = d.careersPage.hub;

  return (
    <>
      <PageHeader locale={locale} d={d} title={c.title} lead={c.lead} />

      <section className="py-16 lg:py-20">
        <Container className="space-y-14">
          <div className="rounded-3xl bg-navy-900 p-7 text-white sm:p-10">
            <h2 className="text-2xl text-gold-300">{c.welfareTitle}</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {c.welfare.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-gold-500 text-navy-950">
                    <Icon name="check" className="size-3.5" strokeWidth={3} />
                  </span>
                  <span className="text-white/90">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-2xl text-navy-900">{c.openingsTitle}</h2>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {c.openings.map((job) => (
                <article key={job.slug} className="flex flex-col rounded-2xl border border-ink-200 bg-white p-6 shadow-card">
                  <h3 className="text-xl font-bold text-navy-900">{job.title}</h3>
                  <p className="mt-2 text-sm text-ink-600">{job.summary}</p>
                  <dl className="mt-4 space-y-1.5 border-t border-ink-100 pt-4 text-sm text-ink-700">
                    <div className="flex justify-between gap-4">
                      <dt className="text-ink-500">{job.location}</dt>
                      <dd className="font-medium text-navy-900">{job.shift}</dd>
                    </div>
                    <p className="text-xs text-brand-700">{job.pay}</p>
                  </dl>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <ButtonLink href={localePath(locale, "/careers/apply-guard")} iconRight="arrow-right">
                      {d.cta.apply}
                    </ButtonLink>
                    <ButtonLink href={site.hotline.href} variant="outline" icon="phone">
                      {site.hotline.display}
                    </ButtonLink>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <CareersTeaser locale={locale} d={d} />
    </>
  );
}
