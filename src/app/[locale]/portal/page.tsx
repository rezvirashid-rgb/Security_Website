import type { Metadata } from "next";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { alternates } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { PortalClient } from "@/components/portal/PortalClient";
import { PageHeader } from "@/components/sections/PageHeader";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  return { title: d.portal.title, description: d.portal.lead, alternates: alternates("/portal", locale) };
}

export default async function PortalPage() {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  return (
    <>
      <PageHeader locale={locale} d={d} title={d.portal.title} lead={d.portal.lead} />
      <section className="py-12 lg:py-16">
        <Container>
          <PortalClient locale={locale} d={d} />
        </Container>
      </section>
    </>
  );
}
