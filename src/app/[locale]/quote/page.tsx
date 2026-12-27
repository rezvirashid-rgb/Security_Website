import type { Metadata } from "next";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { alternates } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { SmartQuoteCalculator } from "@/components/decision/SmartQuoteCalculator";
import { PageHeader } from "@/components/sections/PageHeader";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const q = d.decisionEngine.quotePage;
  return { title: q.title, description: q.lead, alternates: alternates("/quote", locale) };
}

export default async function QuotePage() {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const q = d.decisionEngine.quotePage;

  return (
    <>
      <PageHeader locale={locale} d={d} title={q.title} lead={q.lead} />
      <section className="py-12 lg:py-16">
        <Container>
          <SmartQuoteCalculator locale={locale} d={d} />
        </Container>
      </section>
    </>
  );
}
