import type { Metadata } from "next";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { alternates } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/sections/PageHeader";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const p = d.legalPages.privacy;
  return { title: p.title, description: p.lead, alternates: alternates("/privacy", locale) };
}

export default async function PrivacyPage() {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const p = d.legalPages.privacy;

  return (
    <>
      <PageHeader locale={locale} d={d} title={p.title} lead={p.lead} />
      <section className="py-16 lg:py-20">
        <Container className="max-w-3xl space-y-6">
          <p className="rounded-xl border border-gold-500/40 bg-gold-300/15 p-4 text-sm text-ink-700">{p.draftNotice}</p>
          <p className="text-xs text-ink-500">{p.updated}</p>
          <div className="space-y-6 rounded-2xl border border-ink-200 bg-white p-7 sm:p-9">
            {p.sections.map((s) => (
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
