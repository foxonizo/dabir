import { beforeEach, describe, expect, it } from "vitest";
import {
  __resetForTests,
  selectCompleted,
  selectDroppableTasks,
  selectInbox,
  selectLevel,
  selectListTasks,
  selectStreak,
  selectTaskById,
  selectTasksForView,
  selectTodayGroups,
  selectTodayProgress,
  selectUpcomingDays,
  useAppStore,
} from "../src/store/useAppStore";

const store = () => useAppStore.getState();
const today = "2026-06-10";

beforeEach(() => {
  __resetForTests();
});

function seed() {
  const a = store().addTask({ title: "overdue", due: "2026-06-08" });
  const b = store().addTask({ title: "today", due: today });
  const c = store().addTask({ title: "tomorrow", due: "2026-06-11" });
  const d = store().addTask({ title: "next week", due: "2026-06-16" });
  const e = store().addTask({ title: "too far", due: "2026-06-17" });
  const f = store().addTask({ title: "undated" });
  return { a, b, c, d, e, f };
}

describe("selectTodayGroups", () => {
  it("separates overdue, today and completed-today", () => {
    const { a, b, c, f } = seed();
    // Put an old completion on c to make sure it doesn't count as done today.
    store().updateTask(c.id, {
      completedAt: "2026-06-09T10:00:00.000Z",
    });
    const g = selectTodayGroups(store(), today);
    expect(g.overdue.map((t) => t.id)).toEqual([a.id]);
    expect(g.today.map((t) => t.id)).toEqual([b.id]);
    expect(g.doneToday).toHaveLength(0);
    expect(g.overdue.some((t) => t.id === f.id)).toBe(false);
  });

  it("includes tasks completed today in doneToday", () => {
    const { b } = seed();
    store().updateTask(b.id, {
      completedAt: "2026-06-10T08:30:00.000Z",
    });
    const g = selectTodayGroups(store(), today);
    expect(g.today).toHaveLength(0);
    expect(g.doneToday.map((t) => t.id)).toEqual([b.id]);
  });

  it("sorts groups by order", () => {
    const x = store().addTask({ title: "x", due: today });
    store().reorderTasks([x.id]);
    const g = selectTodayGroups(store(), today);
    expect(g.today.map((t) => t.id)).toEqual([x.id]);
  });
});

describe("selectUpcomingDays", () => {
  it("returns 7 rolling days from today", () => {
    seed();
    const days = selectUpcomingDays(store(), today);
    expect(days).toHaveLength(7);
    expect(days[0].iso).toBe("2026-06-10");
    expect(days[6].iso).toBe("2026-06-16");
    expect(days[1].tasks.map((t) => t.title)).toEqual(["tomorrow"]);
    expect(days[6].tasks.map((t) => t.title)).toEqual(["next week"]);
    // "too far" (06-17) and past-due tasks are excluded.
    expect(days.flatMap((d) => d.tasks).map((t) => t.title)).not.toContain("too far");
    expect(days.flatMap((d) => d.tasks).map((t) => t.title)).not.toContain("overdue");
  });

  it("excludes completed tasks", () => {
    const { c } = seed();
    store().updateTask(c.id, { completedAt: "2026-06-10T09:00:00.000Z" });
    const days = selectUpcomingDays(store(), today);
    expect(days[1].tasks).toHaveLength(0);
  });

  it("respects a custom day count", () => {
    expect(selectUpcomingDays(store(), today, 3)).toHaveLength(3);
  });
});

describe("selectInbox / selectListTasks / selectCompleted", () => {
  it("separates open and done tasks ordered correctly", () => {
    const a = store().addTask({ title: "a" });
    const b = store().addTask({ title: "b" });
    store().updateTask(a.id, { completedAt: "2026-06-10T09:00:00.000Z" });
    store().updateTask(b.id, { completedAt: "2026-06-10T10:00:00.000Z" });
    const inbox = selectInbox(store());
    expect(inbox.open).toHaveLength(0);
    // Most recently completed first.
    expect(inbox.done.map((t) => t.id)).toEqual([b.id, a.id]);
    expect(selectCompleted(store()).map((t) => t.id)).toEqual([b.id, a.id]);
  });

  it("filters by list", () => {
    const list = store().addList({ name: "Work" });
    const a = store().addTask({ title: "a", listId: list.id });
    store().addTask({ title: "b" });
    expect(selectListTasks(store(), list.id).open.map((t) => t.id)).toEqual([a.id]);
  });
});

describe("selectDroppableTasks", () => {
  it("resolves every droppable id family", () => {
    const { a, b } = seed();
    const list = store().addList({ name: "Work" });
    const inList = store().addTask({ title: "listed", listId: list.id, due: today });
    expect(selectDroppableTasks(store(), "today:overdue", today).map((t) => t.id)).toEqual([a.id]);
    expect(selectDroppableTasks(store(), "today:today", today).map((t) => t.id)).toEqual([b.id, inList.id]);
    expect(selectDroppableTasks(store(), "inbox:open", today).length).toBeGreaterThan(0);
    expect(selectDroppableTasks(store(), "upcoming:2026-06-11", today)).toHaveLength(1);
    expect(selectDroppableTasks(store(), `list:${list.id}`, today).map((t) => t.id)).toEqual([inList.id]);
    expect(selectDroppableTasks(store(), "completed", today)).toHaveLength(0);
    expect(selectDroppableTasks(store(), "unknown", today)).toHaveLength(0);
  });
});

describe("selectTasksForView", () => {
  it("returns the right tasks per view", () => {
    const { a, b } = seed();
    expect(selectTasksForView(store(), "today", today).map((t) => t.id)).toEqual([a.id, b.id]);
    // Rolling 7 days includes today, tomorrow and the task on day 7.
    expect(selectTasksForView(store(), "upcoming", today).length).toBe(3);
    expect(selectTasksForView(store(), "inbox", today).length).toBe(6);
    expect(selectTasksForView(store(), "completed", today)).toHaveLength(0);

    const list = store().addList({ name: "Work" });
    const lt = store().addTask({ title: "lt", listId: list.id });
    expect(selectTasksForView(store(), `list:${list.id}`, today).map((t) => t.id)).toEqual([lt.id]);
  });
});

describe("selectTodayProgress", () => {
  it("counts done today over done today + open due/overdue", () => {
    seed(); // overdue, today (2 open due), tomorrow/next week/too far, undated
    const before = selectTodayProgress(store(), today);
    expect(before).toEqual({ done: 0, total: 2 });

    // Complete one of today's tasks.
    const todayTask = store().tasks.find((t) => t.due === today && !t.completedAt)!;
    store().updateTask(todayTask.id, { completedAt: `${today}T12:00:00.000Z` });
    expect(selectTodayProgress(store(), today)).toEqual({ done: 1, total: 2 });
  });

  it("returns 0/0 for an empty state", () => {
    expect(selectTodayProgress(store(), today)).toEqual({ done: 0, total: 0 });
  });
});

describe("derived helpers", () => {
  it("selectStreak / selectLevel / selectTaskById", () => {
    store().addXp(100);
    expect(selectLevel(store()).level).toBe(2);
    expect(selectStreak(store(), today)).toBe(0);
    const t = store().addTask({ title: "x" });
    expect(selectTaskById(store(), t.id)?.title).toBe("x");
    expect(selectTaskById(store(), null)).toBeUndefined();
  });
});
