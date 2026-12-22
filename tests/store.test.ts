import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  __resetForTests,
  selectInbox,
  selectListTasks,
  selectTodayGroups,
  selectTodayProgress,
  selectTasksForView,
  selectUpcomingDays,
  useAppStore,
} from "../src/store/useAppStore";

const TODAY = "2026-12-22";

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 22, 10, 0, 0));
  localStorage.clear();
  __resetForTests();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("task CRUD", () => {
  it("adds a task with defaults to the inbox", () => {
    const task = useAppStore.getState().addTask({ title: "Buy milk" });
    expect(task.listId).toBe("inbox");
    expect(task.due).toBeNull();
    expect(task.priority).toBe(0);
    expect(task.completedAt).toBeNull();
    expect(task.title).toBe("Buy milk");
    expect(useAppStore.getState().tasks).toHaveLength(1);
  });

  it("updates fields via updateTask", () => {
    const { addTask, updateTask } = useAppStore.getState();
    const task = addTask({ title: "Write" });
    updateTask(task.id, { due: TODAY, priority: 3, title: "Write more" });
    const t = useAppStore.getState().tasks[0];
    expect(t.due).toBe(TODAY);
    expect(t.priority).toBe(3);
    expect(t.title).toBe("Write more");
  });

  it("completing awards XP, records the day, refunds exactly on un-complete", () => {
    const s = useAppStore.getState();
    const task = s.addTask({ title: "A", due: TODAY });
    useAppStore.getState().toggleTask(task.id);

    const after = useAppStore.getState();
    const stored = after.tasks[0];
    expect(stored.completedAt).not.toBeNull();
    expect(stored.completedAt!.slice(0, 10)).toBe(TODAY);
    expect(after.xp).toBeGreaterThan(0);
    expect(after.completedByDay[TODAY]).toBe(1);
    const xpAfter = after.xp;
    const awarded = stored.xpAwarded;

    useAppStore.getState().toggleTask(task.id);
    const restored = useAppStore.getState();
    expect(restored.tasks[0].completedAt).toBeNull();
    expect(restored.xp).toBe(xpAfter - awarded);
    expect(restored.completedByDay[TODAY]).toBeUndefined();
  });

  it("deletes a task and clears its selection", () => {
    const s = useAppStore.getState();
    const task = s.addTask({ title: "gone" });
    useAppStore.getState().selectTask(task.id);
    useAppStore.getState().deleteTask(task.id);
    const after = useAppStore.getState();
    expect(after.tasks).toHaveLength(0);
    expect(after.selectedTaskId).toBeNull();
  });

  it("moves a task to a list via moveTask", () => {
    const s = useAppStore.getState();
    const list = s.addList({ name: "Work" });
    const task = s.addTask({ title: "T" });
    useAppStore.getState().moveTask(task.id, list.id);
    expect(useAppStore.getState().tasks[0].listId).toBe(list.id);
  });

  it("deleting a list returns its tasks to the inbox", () => {
    const s = useAppStore.getState();
    const list = s.addList({ name: "Work" });
    s.addTask({ title: "T", listId: list.id });
    useAppStore.getState().deleteList(list.id);
    const after = useAppStore.getState();
    expect(after.lists).toHaveLength(0);
    expect(after.tasks[0].listId).toBe("inbox");
  });

  it("reorders by ids", () => {
    const s = useAppStore.getState();
    const a = s.addTask({ title: "a" });
    const b = s.addTask({ title: "b" });
    const c = s.addTask({ title: "c" });
    useAppStore.getState().reorderTasks([c.id, a.id, b.id]);
    const open = selectInbox(useAppStore.getState()).open;
    expect(open.map((t) => t.title)).toEqual(["c", "a", "b"]);
  });
});

describe("subtasks & notes", () => {
  it("manages the subtask lifecycle", () => {
    const s = useAppStore.getState();
    const task = s.addTask({ title: "parent" });
    useAppStore.getState().addSubtask(task.id, "step one");
    useAppStore.getState().addSubtask(task.id, "step two");

    let stored = useAppStore.getState().tasks[0];
    expect(stored.subtasks).toHaveLength(2);
    const [first, second] = stored.subtasks;

    useAppStore.getState().toggleSubtask(task.id, first.id);
    stored = useAppStore.getState().tasks[0];
    expect(stored.subtasks[0].done).toBe(true);
    expect(stored.subtasks[1].done).toBe(false);

    useAppStore.getState().updateSubtask(task.id, second.id, { title: "renamed" });
    stored = useAppStore.getState().tasks[0];
    expect(stored.subtasks[1].title).toBe("renamed");

    useAppStore.getState().deleteSubtask(task.id, first.id);
    stored = useAppStore.getState().tasks[0];
    expect(stored.subtasks).toHaveLength(1);
    expect(stored.subtasks[0].id).toBe(second.id);
  });

  it("updates note blocks via updateNotes", () => {
    const s = useAppStore.getState();
    const task = s.addTask({ title: "notes" });
    useAppStore.getState().updateNotes(task.id, [
      { id: "b1", type: "heading", text: "Plan" },
      { id: "b2", type: "check", text: "do it", checked: false },
    ]);
    const stored = useAppStore.getState().tasks[0];
    expect(stored.notes).toHaveLength(2);
    expect(stored.notes[0].type).toBe("heading");
  });
});

describe("view selectors", () => {
  it("groups Today into overdue / today / done-today", () => {
    const s = useAppStore.getState();
    s.addTask({ title: "overdue", due: "2026-12-20" });
    s.addTask({ title: "todays", due: TODAY });
    const done = s.addTask({ title: "done-today" });
    useAppStore.getState().toggleTask(done.id);

    const g = selectTodayGroups(useAppStore.getState(), TODAY);
    expect(g.overdue.map((t) => t.title)).toEqual(["overdue"]);
    expect(g.today.map((t) => t.title)).toEqual(["todays"]);
    expect(g.doneToday.map((t) => t.title)).toEqual(["done-today"]);
  });

  it("computes the ring: done today / done + open due today or overdue", () => {
    const s = useAppStore.getState();
    s.addTask({ title: "overdue", due: "2026-12-20" });
    s.addTask({ title: "todays", due: TODAY });
    const done = s.addTask({ title: "done-today" });
    useAppStore.getState().toggleTask(done.id);

    const p = selectTodayProgress(useAppStore.getState(), TODAY);
    expect(p.done).toBe(1);
    expect(p.total).toBe(3);
  });

  it("builds a rolling 7-day Upcoming view", () => {
    const s = useAppStore.getState();
    s.addTask({ title: "in-two-days", due: "2026-12-24" });
    const days = selectUpcomingDays(useAppStore.getState(), TODAY);
    expect(days).toHaveLength(7);
    expect(days[0].iso).toBe(TODAY);
    expect(days[2].tasks.map((t) => t.title)).toEqual(["in-two-days"]);
    expect(days[6].iso).toBe("2026-12-28");
  });

  it("feeds keyboard navigation with the flat per-view task list", () => {
    const s = useAppStore.getState();
    const overdue = s.addTask({ title: "overdue", due: "2026-12-20" });
    const todays = s.addTask({ title: "todays", due: TODAY });
    const flat = selectTasksForView(useAppStore.getState(), "today", TODAY);
    expect(flat.map((t) => t.id)).toEqual([overdue.id, todays.id]);
  });

  it("splits a custom list into open and done", () => {
    const s = useAppStore.getState();
    const list = s.addList({ name: "Work" });
    s.addTask({ title: "open", listId: list.id });
    const done = s.addTask({ title: "done", listId: list.id });
    useAppStore.getState().toggleTask(done.id);

    const { open, done: doneTasks } = selectListTasks(useAppStore.getState(), list.id);
    expect(open.map((t) => t.title)).toEqual(["open"]);
    expect(doneTasks.map((t) => t.title)).toEqual(["done"]);
  });
});

describe("work log (focus sessions)", () => {
  it("records finished focus sessions and persists them", () => {
    const s = useAppStore.getState();
    const task = s.addTask({ title: "deep work" });
    useAppStore.getState().logFocusSession({
      id: "fs1",
      taskId: task.id,
      taskTitle: task.title,
      date: TODAY,
      minutes: 25,
    });

    const after = useAppStore.getState();
    expect(after.focusSessions).toHaveLength(1);
    expect(after.focusSessions[0]).toMatchObject({
      taskId: task.id,
      date: TODAY,
      minutes: 25,
    });

    const raw = localStorage.getItem("kaar-app-v1");
    expect(raw).toBeTruthy();
    const parsed = JSON.parse(raw!) as {
      state: { focusSessions: unknown[] };
    };
    expect(parsed.state.focusSessions).toHaveLength(1);
  });

  it("deletes a single focus session without touching the rest", () => {
    const s = useAppStore.getState();
    const task = s.addTask({ title: "deep work" });
    s.logFocusSession({ id: "fs1", taskId: task.id, taskTitle: task.title, date: TODAY, minutes: 25 });
    s.logFocusSession({ id: "fs2", taskId: task.id, taskTitle: task.title, date: TODAY, minutes: 25 });
    useAppStore.getState().deleteFocusSession("fs1");
    const sessions = useAppStore.getState().focusSessions;
    expect(sessions).toHaveLength(1);
    expect(sessions[0].id).toBe("fs2");
  });

  it("stores and clears a task estimate", () => {
    const s = useAppStore.getState();
    const task = s.addTask({ title: "estimate me" });
    expect(task.estimateMinutes).toBeNull();
    s.updateTask(task.id, { estimateMinutes: 45 });
    expect(useAppStore.getState().tasks[0].estimateMinutes).toBe(45);
    s.updateTask(task.id, { estimateMinutes: null });
    expect(useAppStore.getState().tasks[0].estimateMinutes).toBeNull();
  });

  it("switches the focused task on and off (start/stop)", () => {
    const s = useAppStore.getState();
    const a = s.addTask({ title: "a" });
    const b = s.addTask({ title: "b" });
    s.setFocusTask(a.id);
    expect(useAppStore.getState().focusTaskId).toBe(a.id);
    s.setFocusTask(b.id);
    expect(useAppStore.getState().focusTaskId).toBe(b.id);
    s.setFocusTask(null);
    expect(useAppStore.getState().focusTaskId).toBeNull();
  });

  it("selectTasksForView returns no rows for the log view", () => {
    const s = useAppStore.getState();
    s.addTask({ title: "x" });
    expect(selectTasksForView(useAppStore.getState(), "log", TODAY)).toEqual([]);
  });
});

describe("persistence", () => {
  it("persists tasks, lists, XP and streak days to localStorage", () => {
    useAppStore.getState().addTask({ title: "persist me" });
    const raw = localStorage.getItem("kaar-app-v1");
    expect(raw).toBeTruthy();
    const parsed = JSON.parse(raw!) as { state: { tasks: unknown[] } };
    expect(parsed.state.tasks).toHaveLength(1);
  });
});
