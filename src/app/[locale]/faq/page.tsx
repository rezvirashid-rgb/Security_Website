import type { Metadata } from "next";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { alternates } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { CTABand } from "@/components/sections/CTABand";
import { PageHeader } from "@/components/sections/PageHeader";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const f = d.faqPage;
  return { title: f.title, description: f.lead, alternates: alternates("/faq", locale) };
}

export default async function FaqPage() {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const f = d.faqPage;

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: f.groups.flatMap((g) =>
      g.items.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    ),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <PageHeader locale={locale} d={d} title={f.title} lead={f.lead} />

      <section className="py-16 lg:py-20">
        <Container className="max-w-4xl space-y-12">
          {f.groups.map((group) => (
            <div key={group.title}>
              <h2 className="mb-4 text-xl text-navy-900 sm:text-2xl">{group.title}</h2>
              <div className="divide-y divide-ink-200 overflow-hidden rounded-2xl border border-ink-200 bg-white">
                {group.items.map((item) => (
                  <details key={item.q} className="group">
                    <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-semibold text-navy-900 hover:bg-paper">
                      {item.q}
                      <Icon name="chevron-down" className="size-5 shrink-0 text-ink-500 transition-transform group-open:rotate-180" />
                    </summary>
                    <p className="px-5 pb-5 text-ink-700">{item.a}</p>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </Container>
      </section>

      <CTABand locale={locale} d={d} />
    </>
  );
}
