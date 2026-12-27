export type FestivalKey = "feb21" | "mar26" | "apr14" | "eidFitr" | "eidAzha" | "durgaPuja" | "dec16";

export interface FestivalWindow {
  key: FestivalKey;
  /** Fixed MM-DD for annual national/cultural days */
  fixedMonthDay?: string;
  /** Editable YYYY-MM-DD inclusive windows for lunar festivals (subject to moon sighting) */
  ranges?: readonly { start: string; end: string }[];
}

export const festivalCalendar: readonly FestivalWindow[] = [
  { key: "feb21", fixedMonthDay: "02-21" },
  { key: "mar26", fixedMonthDay: "03-26" },
  { key: "apr14", fixedMonthDay: "04-14" },
  {
    key: "eidFitr",
    ranges: [
      { start: "2026-03-15", end: "2026-03-24" },
      { start: "2027-03-04", end: "2027-03-13" },
    ],
  },
  {
    key: "eidAzha",
    ranges: [
      { start: "2026-05-21", end: "2026-05-31" },
      { start: "2027-05-11", end: "2027-05-21" },
    ],
  },
  {
    key: "durgaPuja",
    ranges: [
      { start: "2026-10-16", end: "2026-10-21" },
      { start: "2027-10-05", end: "2027-10-10" },
    ],
  },
  { key: "dec16", fixedMonthDay: "12-16" },
];

/** Returns the active festival key for an Asia/Dhaka YYYY-MM-DD date string, if any. */
export function matchFestival(dhakaIsoDate: string): FestivalKey | null {
  const monthDay = dhakaIsoDate.slice(5);
  for (const item of festivalCalendar) {
    if (item.fixedMonthDay === monthDay) return item.key;
    if (item.ranges?.some((r) => dhakaIsoDate >= r.start && dhakaIsoDate <= r.end)) {
      return item.key;
    }
  }
  return null;
}
