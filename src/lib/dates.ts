/**
 * Date helpers — everything works on local-time ISO date strings ("YYYY-MM-DD"),
 * so filtering is fast, deterministic and trivially testable.
 */

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function addDaysISO(iso: string, n: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  return toISODate(new Date(y, m - 1, d + n));
}

/** True when a task is due before today (and therefore overdue). */
export function isOverdue(due: string | null, today: string = todayISO()): boolean {
  return !!due && due < today;
}

export function isToday(due: string | null, today: string = todayISO()): boolean {
  return due === today;
}

/** True when `due` falls inside the next `days` days including today. */
export function isWithinNextDays(
  due: string | null,
  today: string,
  days: number,
): boolean {
  return !!due && due >= today && due <= addDaysISO(today, Math.max(0, days - 1));
}

/**
 * Smart-capture natural date parsing (English + Persian keywords).
 * Returns the detected due date (or null) and the cleaned title.
 */
const DATE_WORDS: Array<{ re: RegExp; offset: number }> = [
  { re: /(?:^|\s)(?:today|امروز)(?=\s|$)/i, offset: 0 },
  { re: /(?:^|\s)(?:tomorrow|فردا)(?=\s|$)/i, offset: 1 },
];

export function parseNaturalDate(
  text: string,
  today: string = todayISO(),
): { due: string | null; cleaned: string } {
  let cleaned = text;
  for (const { re, offset } of DATE_WORDS) {
    const m = re.exec(cleaned);
    if (m) {
      cleaned = cleaned.replace(re, " ").replace(/\s+/g, " ").trim();
      return { due: addDaysISO(today, offset), cleaned };
    }
  }
  return { due: null, cleaned: text.trim() };
}

const localeOf = (lang: "en" | "fa") => (lang === "fa" ? "fa-IR" : "en-US");

/** Chip label for a due date, e.g. "Today", "Tomorrow", "دیروز", "Wed · Dec 24". */
export function formatDue(
  due: string,
  lang: "en" | "fa",
  today: string = todayISO(),
): string {
  if (due === today) return lang === "fa" ? "امروز" : "Today";
  if (due === addDaysISO(today, 1)) return lang === "fa" ? "فردا" : "Tomorrow";
  if (due === addDaysISO(today, -1)) return lang === "fa" ? "دیروز" : "Yesterday";
  try {
    const [y, m, d] = due.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    return new Intl.DateTimeFormat(localeOf(lang), {
      weekday: "short",
      month: "short",
      day: "numeric",
    }).format(dt);
  } catch {
    return due;
  }
}

/** Group heading for the Upcoming view, e.g. "Wednesday · December 24". */
export function dayHeading(iso: string, lang: "en" | "fa"): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  try {
    return new Intl.DateTimeFormat(localeOf(lang), {
      weekday: "long",
      month: "long",
      day: "numeric",
    }).format(dt);
  } catch {
    return iso;
  }
}

/** Small date shown in the drawer, e.g. "Dec 24, 2026" / "۲۴ آذر ۱۴۰۵". */
export function formatFullDate(iso: string, lang: "en" | "fa"): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  try {
    return new Intl.DateTimeFormat(localeOf(lang), {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(dt);
  } catch {
    return iso;
  }
}

/** Group key of a completed task by its completion day. */
export function isoDateTimeDay(isoDateTime: string): string {
  return isoDateTime.slice(0, 10);
}
