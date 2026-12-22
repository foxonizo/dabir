import { describe, expect, it } from "vitest";
import {
  buildReport,
  periodRange,
  reportToMarkdown,
} from "../src/lib/reports";
import type { FocusSession, Task } from "../src/types";

const TODAY = "2026-12-22";

const task = (over: Partial<Task>): Task => ({
  id: Math.random().toString(36),
  title: "task",
  listId: "inbox",
  due: null,
  priority: 0,
  subtasks: [],
  notes: [],
  completedAt: null,
  estimateMinutes: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  order: 0,
  xpAwarded: 0,
  ...over,
});

const session = (over: Partial<FocusSession>): FocusSession => ({
  id: Math.random().toString(36),
  taskId: "t",
  taskTitle: "task",
  date: TODAY,
  minutes: 25,
  ...over,
});

describe("periodRange", () => {
  it("covers day = today, week = 7 days, month = 30 days, year = 365 days", () => {
    expect(periodRange("day", TODAY)).toEqual({ from: TODAY, to: TODAY });
    expect(periodRange("week", TODAY)).toEqual({
      from: "2026-12-16",
      to: TODAY,
    });
    expect(periodRange("month", TODAY)).toEqual({
      from: "2026-11-23",
      to: TODAY,
    });
    expect(periodRange("year", TODAY)).toEqual({
      from: "2025-12-23",
      to: TODAY,
    });
  });
});

describe("buildReport", () => {
  const tasks = [
    task({ id: "a", title: "done today", completedAt: `${TODAY}T10:00:00.000Z`, estimateMinutes: 30 }),
    task({ id: "b", title: "done 3 days ago", completedAt: "2026-12-19T09:00:00.000Z", estimateMinutes: 45 }),
    task({ id: "c", title: "done 20 days ago", completedAt: "2026-12-02T09:00:00.000Z", estimateMinutes: 60 }),
    task({ id: "d", title: "done 200 days ago", completedAt: "2026-06-05T09:00:00.000Z" }),
    task({ id: "e", title: "still open" }),
  ];
  const sessions = [
    session({ id: "s1", taskTitle: "focus today", date: TODAY, minutes: 25 }),
    session({ id: "s2", taskTitle: "focus 3 days ago", date: "2026-12-19", minutes: 50 }),
    session({ id: "s3", taskTitle: "focus 20 days ago", date: "2026-12-02", minutes: 25 }),
    session({ id: "s4", taskTitle: "focus 200 days ago", date: "2026-06-05", minutes: 25 }),
  ];

  it("day report includes only today's completions and sessions", () => {
    const r = buildReport(tasks, sessions, "day", TODAY);
    expect(r.completedTasks.map((t) => t.id)).toEqual(["a"]);
    expect(r.sessions.map((s) => s.id)).toEqual(["s1"]);
    expect(r.totalFocusMinutes).toBe(25);
    expect(r.estimatedMinutes).toBe(30);
  });

  it("week report covers the last 7 days", () => {
    const r = buildReport(tasks, sessions, "week", TODAY);
    expect(r.completedTasks.map((t) => t.id)).toEqual(["a", "b"]);
    expect(r.sessions.map((s) => s.id)).toEqual(["s1", "s2"]);
    expect(r.totalFocusMinutes).toBe(75);
    expect(r.estimatedMinutes).toBe(75);
  });

  it("month report covers the last 30 days", () => {
    const r = buildReport(tasks, sessions, "month", TODAY);
    expect(r.completedTasks.map((t) => t.id)).toEqual(["a", "b", "c"]);
    expect(r.totalFocusMinutes).toBe(100);
    expect(r.estimatedMinutes).toBe(135);
  });

  it("year report covers the last 365 days", () => {
    const r = buildReport(tasks, sessions, "year", TODAY);
    expect(r.completedTasks).toHaveLength(4);
    expect(r.sessions).toHaveLength(4);
    expect(r.totalFocusMinutes).toBe(125);
  });

  it("excludes open tasks and sorts newest first", () => {
    const r = buildReport(
      [
        task({ id: "old", title: "old", completedAt: "2026-12-20T10:00:00.000Z" }),
        task({ id: "new", title: "new", completedAt: "2026-12-22T10:00:00.000Z" }),
      ],
      [],
      "week",
      TODAY,
    );
    expect(r.completedTasks.map((t) => t.id)).toEqual(["new", "old"]);
  });
});

describe("reportToMarkdown", () => {
  it("renders counts, tasks and sessions", () => {
    const r = buildReport(
      [task({ title: "Ship release", completedAt: `${TODAY}T10:00:00.000Z`, estimateMinutes: 30 })],
      [session({ taskTitle: "Ship release", minutes: 25 })],
      "day",
      TODAY,
    );
    const md = reportToMarkdown(r, "en");
    expect(md).toContain("# Work report — Day");
    expect(md).toContain(TODAY);
    expect(md).toContain("Ship release");
    expect(md).toContain("30 min");
    expect(md).toContain("25 min");
  });

  it("renders Persian labels for the Persian language", () => {
    const r = buildReport([], [], "week", TODAY);
    const md = reportToMarkdown(r, "fa");
    expect(md).toContain("گزارش کار — هفته");
    expect(md).toContain("چیزی ثبت نشده");
  });
});
