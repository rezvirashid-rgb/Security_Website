import type { Metadata } from "next";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { alternates } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { GuardVerifierClient } from "@/components/decision/GuardVerifierClient";
import { PageHeader } from "@/components/sections/PageHeader";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const v = d.decisionEngine.verifier;
  return { title: v.title, description: v.lead, alternates: alternates("/verify", locale) };
}

export default async function VerifyIndexPage() {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const v = d.decisionEngine.verifier;

  return (
    <>
      <PageHeader locale={locale} d={d} title={v.title} lead={v.lead} />
      <section className="py-12 lg:py-16">
        <Container>
          <GuardVerifierClient locale={locale} d={d} />
        </Container>
      </section>
    </>
  );
}
