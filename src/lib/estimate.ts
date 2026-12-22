import type { Lang } from "../types";

/**
 * Human-friendly duration label for a task estimate (stored in minutes).
 * en: "1h 30m" · fa: "۱ ساعت و ۳۰ دقیقه".
 */
export function formatEstimate(totalMinutes: number, lang: Lang): string {
  const safe = Math.max(0, Math.round(totalMinutes || 0));
  const h = Math.floor(safe / 60);
  const m = safe % 60;

  if (lang === "fa") {
    const nf = new Intl.NumberFormat("fa-IR");
    const parts: string[] = [];
    if (h > 0) parts.push(`${nf.format(h)} ساعت`);
    if (m > 0) parts.push(`${nf.format(m)} دقیقه`);
    return parts.length > 0 ? parts.join(" و ") : `${nf.format(0)} دقیقه`;
  }

  const parts: string[] = [];
  if (h > 0) parts.push(`${h}h`);
  if (m > 0) parts.push(`${m}m`);
  return parts.length > 0 ? parts.join(" ") : "0m";
}

/** Split a minute total into editable hour / minute parts. */
export function splitEstimate(totalMinutes: number | null): {
  hours: number;
  minutes: number;
} {
  const safe = Math.max(0, Math.round(totalMinutes ?? 0));
  return { hours: Math.floor(safe / 60), minutes: safe % 60 };
}
