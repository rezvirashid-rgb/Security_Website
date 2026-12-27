import Link from "next/link";
import { divisions } from "@/data/catalog";
import { localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localDigits } from "@/i18n/format";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Bangladesh3DMap } from "@/components/three/Bangladesh3DMap";

/**
 * Interactive 3D Bangladesh 8-division operations map (built from official
 * geoBoundaries ADM1 boundaries) paired with office & division summary tiles.
 */
export function CoverageSection({ locale, d }: { locale: Locale; d: Dictionary }) {
  const c = d.home.coverage;
  return (
    <section className="bg-white py-20 lg:py-24" aria-labelledby="coverage-title">
      <Container className="grid items-start gap-12 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-5">
          <SectionHeading id="coverage-title" eyebrow={c.eyebrow} title={c.title} lead={c.lead} />

          <div>
            <h3 className="text-base text-navy-900">{c.officesTitle}</h3>
            <ul className="mt-3 grid gap-3">
              {c.offices.map((o) => (
                <li key={o.name} className="flex gap-3 rounded-xl border border-ink-200 bg-paper p-4">
                  <Icon name="map-pin" className="mt-1 size-5 shrink-0 text-alert-600" strokeWidth={2} />
                  <span>
                    <span className="block font-semibold text-navy-900">{o.name}</span>
                    <span className="block text-sm text-ink-600">{o.address}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <ul className="grid grid-cols-2 gap-2.5">
            {divisions.map((div) => {
              const office = "office" in div ? div.office : undefined;
              return (
                <li
                  key={div.key}
                  className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm ${
                    office === "hq"
                      ? "bg-navy-900 text-white"
                      : office === "branch"
                        ? "bg-brand-800 text-white"
                        : "border border-ink-200 bg-paper text-navy-900"
                  }`}
                >
                  <span className="font-semibold">{d.divisions[div.key]}</span>
                  <span className={`text-xs ${office ? "text-white/75" : "text-ink-600"}`}>
                    {localDigits(div.districts, locale)}
                    {c.districts}
                  </span>
                </li>
              );
            })}
          </ul>

          <Link
            href={localePath(locale, "/coverage")}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline"
          >
            {d.cta.learnMore}
            <Icon name="arrow-right" className="size-4" />
          </Link>
        </div>

        <div className="lg:col-span-7">
          <Bangladesh3DMap locale={locale} d={d} />
        </div>
      </Container>
    </section>
  );
}
