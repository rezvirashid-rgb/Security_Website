import type { Metadata } from "next";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { alternates } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/sections/PageHeader";
import { TrainingAcademyClient } from "@/components/training/TrainingAcademyClient";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  return { title: d.trainingPage.title, description: d.trainingPage.lead, alternates: alternates("/training", locale) };
}

export default async function TrainingPage() {
  const [locale, d] = await Promise.all([getLocale(), getDictionary()]);
  return (
    <>
      <PageHeader locale={locale} d={d} title={d.trainingPage.title} lead={d.trainingPage.lead} />
      <section className="py-12 lg:py-16">
        <Container>
          <TrainingAcademyClient locale={locale} d={d} />
        </Container>
      </section>
    </>
  );
}
