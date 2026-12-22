import { useEffect, useRef, useState } from "react";
import { Pause, Play, X } from "lucide-react";
import { useT } from "../i18n";
import { playChime } from "../lib/sound";
import { todayISO } from "../lib/dates";
import { uid } from "../lib/id";
import { FOCUS_SESSION_XP } from "../lib/rewards";
import { selectTaskById, useAppStore } from "../store/useAppStore";
import { useSettings } from "../store/useSettingsStore";
import { ProgressRing } from "./ProgressRing";

const TOTAL_SECONDS = 25 * 60;

/**
 * The minimalist Pomodoro pill — a quiet presence in the bottom corner
 * while you focus. Chimes gently and dissolves when the session ends.
 */
export function FocusPill() {
  const t = useT();
  const soundOn = useSettings((s) => s.soundOn);

  const focusTaskId = useAppStore((s) => s.focusTaskId);
  const tasks = useAppStore((s) => s.tasks);
  const setFocusTask = useAppStore((s) => s.setFocusTask);
  const addXp = useAppStore((s) => s.addXp);

  const [remaining, setRemaining] = useState(TOTAL_SECONDS);
  const [running, setRunning] = useState(true);
  const focusTaskIdRef = useRef<string | null>(focusTaskId);

  // New (or restarted) focus session resets the clock.
  useEffect(() => {
    if (focusTaskId !== focusTaskIdRef.current) {
      focusTaskIdRef.current = focusTaskId;
      setRemaining(TOTAL_SECONDS);
      setRunning(true);
    }
  }, [focusTaskId]);

  useEffect(() => {
    if (!focusTaskId || !running) return;
    const timer = window.setInterval(() => {
      setRemaining((r) => Math.max(0, r - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [focusTaskId, running]);

  // Session finished — log it, chime, award focus XP, dissolve. Kept in
  // its own effect so it fires exactly once (updaters must stay pure).
  useEffect(() => {
    if (!focusTaskId || remaining > 0) return;
    const s = useAppStore.getState();
    const task = s.tasks.find((x) => x.id === focusTaskId);
    s.logFocusSession({
      id: uid(),
      taskId: focusTaskId,
      taskTitle: task?.title ?? "",
      date: todayISO(),
      minutes: Math.round(TOTAL_SECONDS / 60),
    });
    if (soundOn) playChime();
    addXp(FOCUS_SESSION_XP);
    setFocusTask(null);
  }, [remaining, focusTaskId, soundOn, addXp, setFocusTask]);

  if (!focusTaskId) return null;
  const task = selectTaskById({ tasks }, focusTaskId);
  if (!task) return null;

  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");
  const progress = 1 - remaining / TOTAL_SECONDS;

  return (
    <div className="fixed bottom-4 end-4 z-[70] flex items-center gap-2.5 rounded-full border border-hairline bg-card/90 py-1.5 ps-1.5 pe-2 shadow-lift backdrop-blur-xl">
      <ProgressRing progress={progress} size={30} stroke={3}>
        <span className="text-[8.5px] font-semibold tabular-nums text-ink-soft">{mm}</span>
      </ProgressRing>
      <span dir="auto" className="bidi max-w-[150px] truncate text-[12px] font-medium text-ink">
        {task.title}
      </span>
      <span className="text-[12px] font-semibold tabular-nums text-ink-soft">
        {mm}:{ss}
      </span>
      <button
        type="button"
        aria-label={running ? t("focusPause") : t("focusResume")}
        onClick={() => setRunning((v) => !v)}
        className="grid h-7 w-7 place-items-center rounded-full bg-accent/10 text-accent transition-colors hover:bg-accent/20"
      >
        {running ? <Pause size={12} strokeWidth={2.4} /> : <Play size={12} strokeWidth={2.4} />}
      </button>
      <button
        type="button"
        aria-label={t("focusStop")}
        onClick={() => setFocusTask(null)}
        className="grid h-7 w-7 place-items-center rounded-full text-ink-faint transition-colors hover:bg-card-hover hover:text-ink"
      >
        <X size={12} strokeWidth={2.4} />
      </button>
    </div>
  );
}
