import type { Priority, Task } from "../types";
import { addDaysISO, todayISO } from "./dates";

/**
 * The reward economy — deliberately small and quiet.
 * XP is awarded per completion; levels and streaks are derived, never stored.
 */

export const XP_BASE = 10;
export const XP_PRIORITY_BONUS: Record<Priority, number> = { 0: 0, 1: 0, 2: 5, 3: 10 };
export const ON_TIME_BONUS = 5;
export const FOCUS_SESSION_XP = 5;
/** Extra XP per streak day, capped. */
export const streakBonus = (streak: number): number => Math.min(streak, 10);

/**
 * XP for completing `task` today.
 * + base, + priority, + on-time (completed on/before its due date), + streak.
 */
export function xpForTask(task: Task, streak: number, today: string = todayISO()): number {
  let xp = XP_BASE + XP_PRIORITY_BONUS[task.priority];
  if (task.due && today <= task.due) xp += ON_TIME_BONUS;
  xp += streakBonus(streak);
  return xp;
}

export const LEVEL_TITLES_EN = [
  "Novice",
  "Starter",
  "Steady",
  "Focused",
  "Flowing",
  "Diligent",
  "Prodigy",
  "Zen Master",
];

export const LEVEL_TITLES_FA = [
  "تازه‌کار",
  "آغازگر",
  "پایدار",
  "متمرکز",
  "روان",
  "کوشا",
  "نابغه",
  "استادِ آرام",
];

/** Cumulative XP needed to *reach* each level (index 0 → level 1 at 0 XP). */
export const LEVEL_THRESHOLDS = [0, 100, 250, 450, 700, 1000, 1400, 2000];

export interface LevelInfo {
  level: number;
  titleEn: string;
  titleFa: string;
  /** XP within the current level. */
  current: number;
  /** XP needed for the next level, or null at max. */
  toNext: number | null;
  /** 0…1 progress toward the next level (1 when maxed). */
  progress: number;
}

export function levelFromXp(xp: number): LevelInfo {
  let idx = 0;
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_THRESHOLDS[i]) {
      idx = i;
      break;
    }
  }
  const level = idx + 1;
  const base = LEVEL_THRESHOLDS[idx];
  const next = LEVEL_THRESHOLDS[idx + 1] ?? null;
  const span = next !== null ? next - base : 1;
  return {
    level,
    titleEn: LEVEL_TITLES_EN[idx],
    titleFa: LEVEL_TITLES_FA[idx],
    current: xp - base,
    toNext: next !== null ? next - xp : null,
    progress: next !== null ? Math.min(1, (xp - base) / span) : 1,
  };
}

/**
 * Consecutive-day completion streak ending today (or yesterday — today only
 * counts once something is finished, so an in-progress day doesn't break it).
 */
export function computeStreak(
  completedByDay: Record<string, number>,
  today: string = todayISO(),
): number {
  let streak = 0;
  let cursor = today;
  if (!completedByDay[cursor]) cursor = addDaysISO(today, -1);
  while (completedByDay[cursor]) {
    streak++;
    cursor = addDaysISO(cursor, -1);
  }
  return streak;
}
