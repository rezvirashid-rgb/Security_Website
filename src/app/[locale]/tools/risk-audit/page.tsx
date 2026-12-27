import type { Metadata } from "next";
import { localePath } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { alternates } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { RiskAuditTool } from "@/components/decision/RiskAuditTool";
import { PageHeader } from "@/components/sections/PageHeader";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const ra = d.decisionEngine.riskAudit;
  return { title: ra.title, description: ra.lead, alternates: alternates("/tools/risk-audit", locale) };
}

export default async function RiskAuditPage() {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const ra = d.decisionEngine.riskAudit;

  return (
    <>
      <PageHeader
        locale={locale}
        d={d}
        title={ra.title}
        lead={ra.lead}
        trail={[{ href: localePath(locale, "/quote"), label: d.cta.quote }]}
      />
      <section className="py-12 lg:py-16">
        <Container>
          <RiskAuditTool locale={locale} d={d} />
        </Container>
      </section>
    </>
  );
}
