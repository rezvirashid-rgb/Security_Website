import type { Metadata } from "next";
import { site } from "@/config/site";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { alternates } from "@/lib/seo";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { ContactForm } from "@/components/forms/ContactForm";
import { PageHeader } from "@/components/sections/PageHeader";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const c = d.contactPage;
  return { title: c.title, description: c.lead, alternates: alternates("/contact", locale) };
}

export default async function ContactPage() {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const c = d.contactPage;
  const cov = d.home.coverage;

  return (
    <>
      <PageHeader locale={locale} d={d} title={c.title} lead={c.lead} />

      <section className="py-12 lg:py-16">
        <Container className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ContactForm d={d} />
          </div>

          <aside className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl bg-navy-900 p-6 text-white shadow-lift">
              <p className="text-xs font-semibold text-gold-300">{d.topbar.ops}</p>
              <p className="mt-1 text-sm text-white/75">{d.topbar.hours}</p>
              <div className="mt-5 grid gap-3">
                <ButtonLink href={site.hotline.href} variant="alert" icon="phone">
                  {d.cta.hotline}: {site.hotline.display}
                </ButtonLink>
                <ButtonLink href={site.whatsapp} variant="whatsapp" icon="message-circle">
                  {d.cta.whatsapp}
                </ButtonLink>
              </div>
              <p className="mt-4 flex items-center gap-2 text-sm text-white/80">
                <Icon name="mail" className="size-4 text-gold-400" />
                <a href={`mailto:${site.email}`} className="hover:underline">
                  {site.email}
                </a>
              </p>
            </div>

            <div className="rounded-2xl border border-ink-200 bg-white p-6">
              <h2 className="text-base font-bold text-navy-900">{cov.officesTitle}</h2>
              <ul className="mt-4 space-y-3">
                {cov.offices.map((o) => (
                  <li key={o.name} className="flex gap-3 rounded-xl bg-paper p-4">
                    <Icon name="map-pin" className="mt-0.5 size-5 shrink-0 text-alert-600" />
                    <div>
                      <p className="font-semibold text-navy-900">{o.name}</p>
                      <p className="text-sm text-ink-600">{o.address}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </Container>
      </section>
    </>
  );
}
