import type { Metadata } from "next";
import { guardBadgeDirectory } from "@/data/guard-directory";
import { localePath } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { alternates } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { GuardVerifierClient } from "@/components/decision/GuardVerifierClient";
import { PageHeader } from "@/components/sections/PageHeader";

export const instant = false;

export async function generateStaticParams() {
  return guardBadgeDirectory.map((g) => ({ badgeCode: g.badgeCode }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/verify/[badgeCode]">): Promise<Metadata> {
  const { badgeCode } = await params;
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const v = d.decisionEngine.verifier;
  return {
    title: `${v.title} — ${decodeURIComponent(badgeCode)}`,
    description: v.lead,
    alternates: alternates(`/verify/${badgeCode}`, locale),
  };
}

export default async function VerifyBadgePage({ params }: PageProps<"/[locale]/verify/[badgeCode]">) {
  const { badgeCode } = await params;
  const decoded = decodeURIComponent(badgeCode);
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const v = d.decisionEngine.verifier;

  return (
    <>
      <PageHeader
        locale={locale}
        d={d}
        title={v.title}
        lead={v.lead}
        trail={[{ href: localePath(locale, "/verify"), label: v.verifyBtn }]}
      />
      <section className="py-12 lg:py-16">
        <Container>
          <GuardVerifierClient locale={locale} d={d} initialCode={decoded} />
        </Container>
      </section>
    </>
  );
}
