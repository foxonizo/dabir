import { useEffect, useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileText,
  Timer,
  X,
} from "lucide-react";
import { useT } from "../i18n";
import { formatFullDate, todayISO } from "../lib/dates";
import { formatEstimate } from "../lib/estimate";
import {
  REPORT_PERIODS,
  buildReport,
  reportToMarkdown,
  type ReportPeriod,
} from "../lib/reports";
import { useAppStore } from "../store/useAppStore";
import { useSettings } from "../store/useSettingsStore";

const PERIOD_LABEL = {
  day: "reportDay",
  week: "reportWeek",
  month: "reportMonth",
  year: "reportYear",
} as const;

/**
 * Generates a work report for a day, week, month or year from the tasks
 * completed and focus sessions logged in that window.
 */
export function ReportDialog({ onClose }: { onClose: () => void }) {
  const t = useT();
  const lang = useSettings((s) => s.lang);
  const tasks = useAppStore((s) => s.tasks);
  const focusSessions = useAppStore((s) => s.focusSessions);
  const today = todayISO();

  const [period, setPeriod] = useState<ReportPeriod>("week");
  const [copied, setCopied] = useState(false);

  const report = useMemo(
    () => buildReport(tasks, focusSessions, period, today),
    [tasks, focusSessions, period, today],
  );
  const markdown = useMemo(
    () => reportToMarkdown(report, lang),
    [report, lang],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);

  const download = () => {
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dabir-report-${period}-${today}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable — ignore quietly.
    }
  };

  const range =
    report.from === report.to
      ? formatFullDate(report.from, lang)
      : t("reportRange", {
          from: formatFullDate(report.from, lang),
          to: formatFullDate(report.to, lang),
        });

  const tiles: Array<{ icon: React.ReactNode; value: string; label: string }> = [
    {
      icon: <CheckCircle2 size={14} strokeWidth={2.1} className="text-accent" />,
      value: String(report.completedTasks.length),
      label: t("reportCompleted"),
    },
    {
      icon: <Timer size={14} strokeWidth={2.1} className="text-accent" />,
      value: String(report.sessions.length),
      label: t("reportSessions"),
    },
    {
      icon: <Timer size={14} strokeWidth={2.1} className="text-ink-faint" />,
      value: formatEstimate(report.totalFocusMinutes, lang),
      label: t("reportFocusTime"),
    },
    {
      icon: <Clock size={14} strokeWidth={2.1} className="text-ink-faint" />,
      value: formatEstimate(report.estimatedMinutes, lang),
      label: t("reportEstimate"),
    },
  ];

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/30"
        onClick={onClose}
        aria-hidden
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("reportTitle")}
        className="relative z-10 flex max-h-[86vh] w-[600px] max-w-full flex-col overflow-hidden rounded-2xl border border-hairline bg-card shadow-lift"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-hairline px-5 py-4">
          <div className="flex items-center gap-2">
            <FileText size={16} strokeWidth={2.2} className="text-accent" />
            <h2 className="text-[15px] font-bold text-ink">{t("reportTitle")}</h2>
          </div>
          <button
            type="button"
            aria-label={t("close")}
            onClick={onClose}
            className="grid h-7 w-7 place-items-center rounded-lg text-ink-faint transition-colors hover:bg-card-hover hover:text-ink"
          >
            <X size={15} strokeWidth={2.2} />
          </button>
        </div>

        {/* Period selector */}
        <div className="flex items-center justify-between gap-3 border-b border-hairline px-5 py-3">
          <div className="flex rounded-lg bg-canvas p-0.5">
            {REPORT_PERIODS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`rounded-[7px] px-3 py-1 text-[12px] font-medium transition-colors ${
                  period === p
                    ? "bg-card text-ink shadow-soft"
                    : "text-ink-faint hover:text-ink-soft"
                }`}
              >
                {t(PERIOD_LABEL[p])}
              </button>
            ))}
          </div>
          <span className="truncate text-[11px] text-ink-faint" dir="auto">
            {range}
          </span>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {tiles.map((tile) => (
              <div
                key={tile.label}
                className="rounded-xl border border-hairline bg-canvas/60 px-3 py-2.5"
              >
                <div className="flex items-center gap-1.5 text-[13px] font-bold tabular-nums text-ink">
                  {tile.icon}
                  {tile.value}
                </div>
                <div className="mt-0.5 text-[10.5px] leading-tight text-ink-faint">
                  {tile.label}
                </div>
              </div>
            ))}
          </div>

          {report.completedTasks.length === 0 &&
          report.sessions.length === 0 ? (
            <p className="px-1 py-8 text-center text-[12.5px] text-ink-faint">
              {t("reportEmpty")}
            </p>
          ) : (
            <>
              <h3 className="mb-1.5 mt-4 text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
                {t("reportCompleted")}
              </h3>
              {report.completedTasks.length === 0 ? (
                <p className="px-1 text-[12px] text-ink-faint">
                  {t("reportEmpty")}
                </p>
              ) : (
                <div className="rounded-xl border border-hairline">
                  {report.completedTasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center gap-2.5 border-b border-hairline px-3 py-2 last:border-b-0"
                    >
                      <CheckCircle2
                        size={13}
                        strokeWidth={2.2}
                        className="shrink-0 text-accent"
                      />
                      <span
                        dir="auto"
                        className="bidi min-w-0 flex-1 truncate text-[12.5px] font-medium text-ink"
                      >
                        {task.title}
                      </span>
                      {task.estimateMinutes ? (
                        <span className="shrink-0 text-[10.5px] tabular-nums text-ink-faint">
                          {formatEstimate(task.estimateMinutes, lang)}
                        </span>
                      ) : null}
                      <span className="w-[86px] shrink-0 text-end text-[10.5px] tabular-nums text-ink-faint">
                        {formatFullDate(task.completedAt!.slice(0, 10), lang)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <h3 className="mb-1.5 mt-4 text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
                {t("reportSessions")}
              </h3>
              {report.sessions.length === 0 ? (
                <p className="px-1 text-[12px] text-ink-faint">
                  {t("reportEmpty")}
                </p>
              ) : (
                <div className="rounded-xl border border-hairline">
                  {report.sessions.map((session) => (
                    <div
                      key={session.id}
                      className="flex items-center gap-2.5 border-b border-hairline px-3 py-2 last:border-b-0"
                    >
                      <Timer
                        size={13}
                        strokeWidth={2.2}
                        className="shrink-0 text-accent"
                      />
                      <span
                        dir="auto"
                        className="bidi min-w-0 flex-1 truncate text-[12.5px] text-ink-soft"
                      >
                        {session.taskTitle}
                      </span>
                      <span className="shrink-0 rounded-full bg-accent/10 px-2 py-0.5 text-[10.5px] font-semibold text-accent">
                        {formatEstimate(session.minutes, lang)}
                      </span>
                      <span className="w-[86px] shrink-0 text-end text-[10.5px] tabular-nums text-ink-faint">
                        {formatFullDate(session.date, lang)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-hairline px-5 py-3">
          <button
            type="button"
            onClick={copy}
            className="flex items-center gap-1.5 rounded-full border border-hairline px-3.5 py-1.5 text-[12px] font-semibold text-ink-soft transition-colors hover:border-accent hover:text-accent"
          >
            {copied ? (
              <Check size={13} strokeWidth={2.4} />
            ) : (
              <Copy size={13} strokeWidth={2.2} />
            )}
            {copied ? t("reportCopied") : t("reportCopy")}
          </button>
          <button
            type="button"
            onClick={download}
            className="flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-1.5 text-[12px] font-semibold text-white transition-opacity hover:opacity-85"
          >
            <Download size={13} strokeWidth={2.2} />
            {t("reportDownload")}
          </button>
        </div>
      </div>
    </div>
  );
}
