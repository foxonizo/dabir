import { describe, expect, it } from "vitest";
import {
  LEVEL_THRESHOLDS,
  ON_TIME_BONUS,
  XP_BASE,
  computeStreak,
  levelFromXp,
  streakBonus,
  xpForTask,
} from "../src/lib/rewards";
import type { Task } from "../src/types";

const makeTask = (patch: Partial<Task>): Task => ({
  id: "t",
  title: "x",
  listId: "inbox",
  due: null,
  priority: 0,
  subtasks: [],
  notes: [],
  completedAt: null,
  estimateMinutes: null,
  createdAt: "2026-12-01T00:00:00.000Z",
  order: 0,
  xpAwarded: 0,
  ...patch,
});

describe("xpForTask", () => {
  it("awards base XP for a plain task", () => {
    expect(xpForTask(makeTask({}), 0, "2026-12-22")).toBe(XP_BASE);
  });

  it("adds priority bonuses", () => {
    expect(xpForTask(makeTask({ priority: 1 }), 0, "2026-12-22")).toBe(XP_BASE);
    expect(xpForTask(makeTask({ priority: 2 }), 0, "2026-12-22")).toBe(XP_BASE + 5);
    expect(xpForTask(makeTask({ priority: 3 }), 0, "2026-12-22")).toBe(XP_BASE + 10);
  });

  it("awards the on-time bonus only when due today or later", () => {
    expect(xpForTask(makeTask({ due: "2026-12-22" }), 0, "2026-12-22")).toBe(
      XP_BASE + ON_TIME_BONUS,
    );
    expect(xpForTask(makeTask({ due: "2026-12-23" }), 0, "2026-12-22")).toBe(
      XP_BASE + ON_TIME_BONUS,
    );
    expect(xpForTask(makeTask({ due: "2026-12-20" }), 0, "2026-12-22")).toBe(XP_BASE);
    expect(xpForTask(makeTask({ due: null }), 0, "2026-12-22")).toBe(XP_BASE);
  });

  it("adds a capped streak bonus", () => {
    expect(xpForTask(makeTask({}), 3, "2026-12-22")).toBe(XP_BASE + 3);
    expect(xpForTask(makeTask({}), 50, "2026-12-22")).toBe(XP_BASE + 10);
    expect(streakBonus(50)).toBe(10);
    expect(streakBonus(4)).toBe(4);
  });
});

describe("levelFromXp", () => {
  it("matches the spec example: 450 XP → Level 4 • Focused", () => {
    const lv = levelFromXp(450);
    expect(lv.level).toBe(4);
    expect(lv.titleEn).toBe("Focused");
    expect(lv.titleFa).toBe("متمرکز");
  });

  it("is monotonic across thresholds", () => {
    for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
      expect(levelFromXp(LEVEL_THRESHOLDS[i]).level).toBe(i + 1);
    }
  });

  it("reports progress toward the next level", () => {
    const lv = levelFromXp(150); // level 2 starts at 100, next at 250
    expect(lv.level).toBe(2);
    expect(lv.current).toBe(50);
    expect(lv.toNext).toBe(100);
    expect(lv.progress).toBeCloseTo(50 / 150);
  });

  it("caps at the final level", () => {
    const lv = levelFromXp(99999);
    expect(lv.toNext).toBeNull();
    expect(lv.progress).toBe(1);
  });
});

describe("computeStreak", () => {
  it("counts consecutive days ending today", () => {
    expect(computeStreak({ "2026-12-22": 2, "2026-12-21": 1 }, "2026-12-22")).toBe(2);
    expect(computeStreak({ "2026-12-22": 1, "2026-12-21": 1, "2026-12-20": 3 }, "2026-12-22")).toBe(3);
  });

  it("keeps yesterday's streak alive before today's first completion", () => {
    expect(computeStreak({ "2026-12-21": 1, "2026-12-20": 1 }, "2026-12-22")).toBe(2);
  });

  it("breaks on a gap", () => {
    expect(computeStreak({ "2026-12-22": 1, "2026-12-20": 1 }, "2026-12-22")).toBe(1);
  });

  it("is zero with no history", () => {
    expect(computeStreak({}, "2026-12-22")).toBe(0);
  });
});
