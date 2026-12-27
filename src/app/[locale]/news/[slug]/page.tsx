import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { newsSlugs, type NewsSlug } from "@/data/catalog";
import { localePath } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { alternates } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { CTABand } from "@/components/sections/CTABand";
import { PageHeader } from "@/components/sections/PageHeader";

export const instant = false;

const isNewsSlug = (v: string): v is NewsSlug => (newsSlugs as readonly string[]).includes(v);

export async function generateStaticParams() {
  return newsSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/news/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  if (!isNewsSlug(slug)) return {};
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const item = d.newsPage.items[slug];
  return { title: item.title, description: item.summary, alternates: alternates(`/news/${slug}`, locale) };
}

export default async function NewsArticlePage({ params }: PageProps<"/[locale]/news/[slug]">) {
  const { slug } = await params;
  if (!isNewsSlug(slug)) notFound();
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const n = d.newsPage;
  const item = n.items[slug];

  return (
    <>
      <PageHeader
        locale={locale}
        d={d}
        title={item.title}
        lead={item.summary}
        trail={[{ href: localePath(locale, "/news"), label: d.footer.news }]}
      />

      <section className="py-16 lg:py-20">
        <Container className="max-w-3xl space-y-6">
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="rounded-full bg-brand-50 px-3 py-1 font-semibold text-brand-700">{item.category}</span>
            <span className="text-ink-500">{item.date}</span>
          </div>

          <div className="space-y-4 rounded-2xl border border-ink-200 bg-white p-7 sm:p-9">
            {item.body.map((para) => (
              <p key={para} className="text-lg text-ink-700">
                {para}
              </p>
            ))}
          </div>

          <Link href={localePath(locale, "/news")} className="inline-block text-sm font-semibold text-brand-700 hover:underline">
            ← {n.backToNews}
          </Link>
        </Container>
      </section>

      <CTABand locale={locale} d={d} />
    </>
  );
}
