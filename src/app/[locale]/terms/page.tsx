import type { Metadata } from "next";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { alternates } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/sections/PageHeader";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const t = d.legalPages.terms;
  return { title: t.title, description: t.lead, alternates: alternates("/terms", locale) };
}

export default async function TermsPage() {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const t = d.legalPages.terms;

  return (
    <>
      <PageHeader locale={locale} d={d} title={t.title} lead={t.lead} />
      <section className="py-16 lg:py-20">
        <Container className="max-w-3xl space-y-6">
          <p className="rounded-xl border border-gold-500/40 bg-gold-300/15 p-4 text-sm text-ink-700">{t.draftNotice}</p>
          <p className="text-xs text-ink-500">{t.updated}</p>
          <div className="space-y-6 rounded-2xl border border-ink-200 bg-white p-7 sm:p-9">
            {t.sections.map((s) => (
              <section key={s.heading}>
                <h2 className="text-lg font-bold text-navy-900">{s.heading}</h2>
                <p className="mt-2 text-ink-700">{s.body}</p>
              </section>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
