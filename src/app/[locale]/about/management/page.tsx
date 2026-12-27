import type { Metadata } from "next";
import { localePath } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { alternates } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { PhotoPlaceholder } from "@/components/ui/PhotoPlaceholder";
import { CTABand } from "@/components/sections/CTABand";
import { PageHeader } from "@/components/sections/PageHeader";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const m = d.aboutPage.management;
  return { title: m.title, description: m.lead, alternates: alternates("/about/management", locale) };
}

export default async function ManagementPage() {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  const m = d.aboutPage.management;

  return (
    <>
      <PageHeader
        locale={locale}
        d={d}
        title={m.title}
        lead={m.lead}
        trail={[{ href: localePath(locale, "/about"), label: d.nav.about }]}
      />

      <section className="py-16 lg:py-20">
        <Container className="space-y-16">
          <div className="grid items-start gap-10 rounded-3xl border border-ink-200 bg-white p-7 shadow-card sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <PhotoPlaceholder caption={d.home.leadership.photo} className="aspect-[4/5] w-full" />
              <p className="mt-4 text-lg font-bold text-navy-900">{d.home.leadership.name}</p>
              <p className="text-sm text-ink-600">{d.home.leadership.role}</p>
            </div>
            <div className="space-y-4 lg:col-span-8">
              <h2 className="text-2xl text-navy-900">{m.mdFullTitle}</h2>
              {m.mdFull.map((para) => (
                <p key={para} className="text-lg text-ink-700">
                  {para}
                </p>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-2xl text-navy-900">{m.teamTitle}</h2>
            <p className="mt-2 text-sm text-ink-600">{m.teamNote}</p>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {m.members.map((member) => (
                <article key={member.rank} className="rounded-2xl border border-ink-200 bg-white p-6 shadow-card">
                  <PhotoPlaceholder caption={member.photo} className="aspect-[4/3] w-full" />
                  <h3 className="mt-5 text-lg font-bold text-navy-900">{member.name}</h3>
                  <p className="text-sm font-semibold text-brand-700">{member.rank}</p>
                  <p className="mt-2 text-sm text-ink-600">{member.bio}</p>
                </article>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <CTABand locale={locale} d={d} />
    </>
  );
}
