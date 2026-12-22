import { CheckCircle2, Flame } from "lucide-react";
import { useT } from "../i18n";
import { formatFullDate, todayISO } from "../lib/dates";
import {
  selectCompleted,
  selectLevel,
  selectStreak,
  useAppStore,
} from "../store/useAppStore";
import { useSettings } from "../store/useSettingsStore";

/**
 * The quiet stats popover — a classy level badge, XP progress to the
 * next level and the current streak. No popups, ever.
 */
export function StatsPopover() {
  const t = useT();
  const lang = useSettings((s) => s.lang);

  const xp = useAppStore((s) => s.xp);
  const tasks = useAppStore((s) => s.tasks);
  const completedByDay = useAppStore((s) => s.completedByDay);

  const level = selectLevel({ xp });
  const streak = selectStreak({ completedByDay }, todayISO());
  const completed = selectCompleted({ tasks });
  const lastDone = completed[0]?.completedAt?.slice(0, 10);

  return (
    <div className="p-3">
      <div className="flex items-baseline justify-between">
        <span className="text-[12px] font-semibold text-ink-soft">
          {t("level")} {level.level}
        </span>
        <span className="text-[11px] tabular-nums text-ink-faint">{xp} XP</span>
      </div>
      <div className="mt-0.5 text-[15px] font-bold text-ink">
        {lang === "fa" ? level.titleFa : level.titleEn}
      </div>

      {/* XP progress */}
      <div className="mt-3">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-card-hover">
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-500"
            style={{ width: `${Math.round(level.progress * 100)}%` }}
          />
        </div>
        <div className="mt-1.5 text-[10.5px] text-ink-faint">
          {level.toNext !== null
            ? t("xpToNext", { xp: level.toNext, n: level.level + 1 })
            : t("maxLevel")}
        </div>
      </div>

      <div className="mt-3 space-y-1.5 border-t border-hairline pt-3">
        <div className="flex items-center gap-2 text-[12px] text-ink-soft">
          <Flame size={13} strokeWidth={2.2} className={streak > 0 ? "text-accent" : "text-ink-faint"} />
          <span>
            {streak === 1 ? t("streakOne") : t("streakDays", { n: streak })}
          </span>
        </div>
        <div className="flex items-center gap-2 text-[12px] text-ink-soft">
          <CheckCircle2 size={13} strokeWidth={2.2} className="text-ink-faint" />
          <span>
            {completed.length === 1
              ? t("tasksOne")
              : t("tasksCompleted", { n: completed.length })}
          </span>
        </div>
        {lastDone && (
          <div className="text-[10.5px] pt-0.5 text-ink-faint">
            {t("completed")} · {formatFullDate(lastDone, lang)}
          </div>
        )}
      </div>
    </div>
  );
}
