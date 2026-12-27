import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { site } from "@/config/site";
import { industries, services, type IndustrySlug, type ServiceSlug } from "@/data/catalog";
import { localePath } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { alternates } from "@/lib/seo";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { CTABand } from "@/components/sections/CTABand";
import { PageHeader } from "@/components/sections/PageHeader";

export const instant = false;

const isIndustrySlug = (v: string): v is IndustrySlug => industries.some((i) => i.slug === v);

export async function generateStaticParams() {
  return industries.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/industries/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  if (!isIndustrySlug(slug)) return {};
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const item = d.industriesPage.items[slug];
  return { title: item.title, description: item.summary, alternates: alternates(`/industries/${slug}`, locale) };
}

export default async function IndustryPage({ params }: PageProps<"/[locale]/industries/[slug]">) {
  const { slug } = await params;
  if (!isIndustrySlug(slug)) notFound();
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const t = d.industriesPage.detail;
  const item = d.industriesPage.items[slug];
  const others = industries.filter((i) => i.slug !== slug);
  const recServices = services.filter((s) => (item.recommended as readonly string[]).includes(s.slug));

  return (
    <>
      <PageHeader
        locale={locale}
        d={d}
        title={item.title}
        lead={item.summary}
        trail={[{ href: localePath(locale, "/industries"), label: d.nav.industries }]}
      />

      <Container className="grid gap-12 py-14 lg:grid-cols-12 lg:py-20">
        <div className="space-y-12 lg:col-span-8">
          <p className="text-lg text-ink-700">{item.intro}</p>

          <section>
            <h2 className="mb-5 text-xl text-navy-900 sm:text-2xl">{t.riskTitle}</h2>
            <ul className="grid gap-3">
              {item.risks.map((risk) => (
                <li key={risk} className="flex gap-3 rounded-xl border border-alert-100 bg-alert-50/40 p-4 text-ink-700">
                  <Icon name="triangle-alert" className="mt-0.5 size-5 shrink-0 text-alert-600" />
                  <span>{risk}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="mb-5 text-xl text-navy-900 sm:text-2xl">{t.approachTitle}</h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {item.approach.map((ap) => (
                <li key={ap} className="flex gap-3 rounded-xl border border-ink-200 bg-white p-4">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-brand-700 text-white">
                    <Icon name="check" className="size-3.5" strokeWidth={3} />
                  </span>
                  <span className="text-ink-700">{ap}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl bg-navy-900 p-6 text-white sm:p-8">
            <h2 className="text-xl text-gold-300">{t.complianceTitle}</h2>
            <ul className="mt-4 grid gap-3">
              {item.compliance.map((c) => (
                <li key={c} className="flex gap-3 text-white/85">
                  <Icon name="badge-check" className="mt-0.5 size-5 shrink-0 text-gold-400" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="mb-5 text-xl text-navy-900 sm:text-2xl">{t.servicesTitle}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {recServices.map((s) => {
                const svc = d.services.items[s.slug as ServiceSlug];
                return (
                  <Link
                    key={s.slug}
                    href={localePath(locale, `/services/${s.slug}`)}
                    className="group flex items-start gap-4 rounded-2xl border border-ink-200 bg-white p-5 transition-colors hover:border-brand-300"
                  >
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                      <Icon name={s.icon} className="size-5" />
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-navy-900 group-hover:text-brand-700">{svc.title}</h3>
                      <p className="mt-1 text-sm text-ink-600">{svc.summary}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        </div>

        <aside className="lg:col-span-4">
          <div className="space-y-6 lg:sticky lg:top-28">
            <div className="relative isolate overflow-hidden rounded-2xl bg-navy-900 p-6 text-white shadow-lift">
              <div className="bg-jamdani absolute inset-0 -z-10 opacity-[0.08]" />
              <h2 className="text-xl text-white">{t.asideTitle}</h2>
              <p className="mt-2 text-sm text-white/75">{t.asideText}</p>
              <div className="mt-5 grid gap-3">
                <ButtonLink href={localePath(locale, "/quote")} iconRight="arrow-right">
                  {d.cta.quote}
                </ButtonLink>
                <ButtonLink href={site.hotline.href} variant="alert" icon="phone">
                  {d.cta.hotline}: {site.hotline.display}
                </ButtonLink>
                <ButtonLink href={site.whatsapp} variant="whatsapp" icon="message-circle">
                  {d.cta.whatsapp}
                </ButtonLink>
              </div>
            </div>

            <nav aria-label={t.related} className="rounded-2xl border border-ink-200 bg-white p-5">
              <h2 className="mb-3 text-base text-navy-900">{t.related}</h2>
              <ul className="divide-y divide-ink-100">
                {others.map((o) => (
                  <li key={o.slug}>
                    <Link
                      href={localePath(locale, `/industries/${o.slug}`)}
                      className="flex min-h-11 items-center gap-3 py-2 text-[0.95rem] text-ink-700 hover:text-brand-700"
                    >
                      <Icon name={o.icon} className="size-5 text-brand-600" />
                      {d.industriesPage.items[o.slug].title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </aside>
      </Container>

      <CTABand locale={locale} d={d} />
    </>
  );
}
