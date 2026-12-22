import type { FocusSession, Lang, Task } from "../types";
import { addDaysISO, todayISO } from "./dates";

export type ReportPeriod = "day" | "week" | "month" | "year";

export const REPORT_PERIODS: ReportPeriod[] = ["day", "week", "month", "year"];

/**
 * Rolling windows ending today (inclusive):
 * day = today · week = last 7 days · month = last 30 · year = last 365.
 */
export function periodRange(
  period: ReportPeriod,
  today: string = todayISO(),
): { from: string; to: string } {
  switch (period) {
    case "day":
      return { from: today, to: today };
    case "week":
      return { from: addDaysISO(today, -6), to: today };
    case "month":
      return { from: addDaysISO(today, -29), to: today };
    case "year":
      return { from: addDaysISO(today, -364), to: today };
  }
}

export interface WorkReport {
  period: ReportPeriod;
  from: string;
  to: string;
  completedTasks: Task[];
  sessions: FocusSession[];
  totalFocusMinutes: number;
  estimatedMinutes: number;
}

const byNewest = (a: string, b: string) => (a < b ? 1 : -1);

export function buildReport(
  tasks: Task[],
  sessions: FocusSession[],
  period: ReportPeriod,
  today: string = todayISO(),
): WorkReport {
  const { from, to } = periodRange(period, today);
  const inRange = (iso: string) => iso >= from && iso <= to;

  const completedTasks = tasks
    .filter((t) => !!t.completedAt && inRange(t.completedAt.slice(0, 10)))
    .sort((a, b) => byNewest(a.completedAt!, b.completedAt!));

  const reportSessions = sessions
    .filter((s) => inRange(s.date))
    .sort((a, b) => byNewest(a.date, b.date));

  return {
    period,
    from,
    to,
    completedTasks,
    sessions: reportSessions,
    totalFocusMinutes: reportSessions.reduce((n, s) => n + s.minutes, 0),
    estimatedMinutes: completedTasks.reduce(
      (n, t) => n + (t.estimateMinutes ?? 0),
      0,
    ),
  };
}

const LABELS = {
  en: {
    title: "Work report",
    period: "Period",
    completed: "Completed tasks",
    sessions: "Focus sessions",
    focusTime: "Focus time",
    estimate: "Estimated time",
    none: "Nothing logged in this period.",
    minutes: "min",
    day: "Day",
    week: "Week",
    month: "Month",
    year: "Year",
  },
  fa: {
    title: "گزارش کار",
    period: "بازه",
    completed: "کارهای انجام‌شده",
    sessions: "جلسات تمرکز",
    focusTime: "زمان تمرکز",
    estimate: "برآورد زمان",
    none: "در این بازه چیزی ثبت نشده است.",
    minutes: "دقیقه",
    day: "روز",
    week: "هفته",
    month: "ماه",
    year: "سال",
  },
} as const;

/** Render a report as a clean, shareable Markdown document. */
export function reportToMarkdown(
  report: WorkReport,
  lang: Lang = "en",
): string {
  const l = LABELS[lang];
  const lines: string[] = [];
  lines.push(`# ${l.title} — ${l[report.period]}`);
  lines.push("");
  lines.push(`**${l.period}:** ${report.from} → ${report.to}`);
  lines.push(
    `**${l.completed}:** ${report.completedTasks.length} · ` +
      `**${l.sessions}:** ${report.sessions.length} · ` +
      `**${l.focusTime}:** ${report.totalFocusMinutes} ${l.minutes} · ` +
      `**${l.estimate}:** ${report.estimatedMinutes} ${l.minutes}`,
  );
  lines.push("");

  lines.push(`## ${l.completed}`);
  if (report.completedTasks.length === 0) {
    lines.push(`- ${l.none}`);
  } else {
    for (const t of report.completedTasks) {
      const date = t.completedAt!.slice(0, 10);
      const est = t.estimateMinutes ? ` (${t.estimateMinutes} ${l.minutes})` : "";
      lines.push(`- [${date}] ${t.title}${est}`);
    }
  }
  lines.push("");

  lines.push(`## ${l.sessions}`);
  if (report.sessions.length === 0) {
    lines.push(`- ${l.none}`);
  } else {
    for (const s of report.sessions) {
      lines.push(`- [${s.date}] ${s.taskTitle} — ${s.minutes} ${l.minutes}`);
    }
  }
  lines.push("");
  return lines.join("\n");
}
