import { Minus, Plus } from "lucide-react";
import { useT } from "../i18n";
import { formatEstimate, splitEstimate } from "../lib/estimate";
import { useSettings } from "../store/useSettingsStore";

interface EstimatePickerProps {
  /** Current estimate in minutes, or null. */
  value: number | null;
  onChange: (minutes: number | null) => void;
}

/**
 * Adjust a task estimate by hours and minutes. The inputs accept any
 * value (hours 0–99, minutes 0–59); the ± buttons nudge them quickly.
 * Changes apply immediately.
 */
export function EstimatePicker({ value, onChange }: EstimatePickerProps) {
  const t = useT();
  const lang = useSettings((s) => s.lang);
  const { hours, minutes } = splitEstimate(value);
  const total = hours * 60 + minutes;

  const change = (h: number, m: number) => {
    const hh = Math.max(0, Math.min(99, Math.floor(Number(h) || 0)));
    const mm = Math.max(0, Math.min(59, Math.floor(Number(m) || 0)));
    const next = hh * 60 + mm;
    onChange(next > 0 ? next : null);
  };

  const nudgeBtn =
    "grid h-6 w-6 shrink-0 place-items-center rounded-lg border border-hairline text-ink-faint transition-colors hover:border-hairline-strong hover:text-ink";

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2 pb-0.5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
          {t("estimate")}
        </span>
        <span className="text-[12px] font-semibold tabular-nums text-accent">
          {formatEstimate(total, lang)}
        </span>
      </div>

      {/* Hours */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-medium text-ink-soft">{t("hours")}</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label={`${t("hours")} -`}
            onClick={() => change(hours - 1, minutes)}
            className={nudgeBtn}
          >
            <Minus size={11} strokeWidth={2.4} />
          </button>
          <input
            type="number"
            min={0}
            max={99}
            inputMode="numeric"
            value={hours}
            aria-label={t("hours")}
            onChange={(e) => change(Number(e.target.value), minutes)}
            className="h-6 w-11 rounded-lg border border-hairline bg-canvas text-center text-[12.5px] tabular-nums text-ink outline-none focus:border-accent"
          />
          <button
            type="button"
            aria-label={`${t("hours")} +`}
            onClick={() => change(hours + 1, minutes)}
            className={nudgeBtn}
          >
            <Plus size={11} strokeWidth={2.4} />
          </button>
        </div>
      </div>

      {/* Minutes */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-medium text-ink-soft">{t("minutes")}</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label={`${t("minutes")} -`}
            onClick={() => change(hours, minutes - 5)}
            className={nudgeBtn}
          >
            <Minus size={11} strokeWidth={2.4} />
          </button>
          <input
            type="number"
            min={0}
            max={59}
            inputMode="numeric"
            value={minutes}
            aria-label={t("minutes")}
            onChange={(e) => change(hours, Number(e.target.value))}
            className="h-6 w-11 rounded-lg border border-hairline bg-canvas text-center text-[12.5px] tabular-nums text-ink outline-none focus:border-accent"
          />
          <button
            type="button"
            aria-label={`${t("minutes")} +`}
            onClick={() => change(hours, minutes + 5)}
            className={nudgeBtn}
          >
            <Plus size={11} strokeWidth={2.4} />
          </button>
        </div>
      </div>

      {total > 0 && (
        <button
          type="button"
          onClick={() => onChange(null)}
          className="w-full rounded-lg border-t border-hairline pt-2 text-center text-[11.5px] text-ink-soft transition-colors hover:text-ink"
        >
          {t("estimateClear")}
        </button>
      )}
    </div>
  );
}
