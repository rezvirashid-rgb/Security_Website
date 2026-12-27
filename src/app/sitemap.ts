import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { caseStudySlugs, industries, newsSlugs, services } from "@/data/catalog";
import { locales } from "@/i18n/config";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = [
    "",
    "/about",
    "/about/licences",
    "/about/management",
    "/services",
    ...services.map((s) => `/services/${s.slug}`),
    "/industries",
    ...industries.map((i) => `/industries/${i.slug}`),
    "/training",
    "/clients",
    ...caseStudySlugs.map((c) => `/case-studies/${c}`),
    "/coverage",
    "/careers",
    "/careers/apply-guard",
    "/quote",
    "/tools/risk-audit",
    "/verify",
    "/portal",
    "/faq",
    "/news",
    ...newsSlugs.map((n) => `/news/${n}`),
    "/contact",
    "/privacy",
    "/terms",
  ];

  return locales.flatMap((locale) =>
    staticPaths.map((p) => ({
      url: `${site.url}/${locale}${p}`,
      changeFrequency: "weekly" as const,
      priority: p === "" ? 1.0 : 0.7,
    })),
  );
}
