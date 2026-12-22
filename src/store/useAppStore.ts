import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  FocusSession,
  List,
  NoteBlock,
  Priority,
  Subtask,
  Task,
  ViewId,
} from "../types";
import { uid } from "../lib/id";
import {
  computeStreak,
  levelFromXp,
  xpForTask,
} from "../lib/rewards";
import { addDaysISO, isOverdue, todayISO } from "../lib/dates";

const nowISO = () => new Date().toISOString();

interface AddTaskInput {
  title: string;
  listId?: string;
  due?: string | null;
  priority?: Priority;
  estimateMinutes?: number | null;
}

interface AppState {
  tasks: Task[];
  lists: List[];
  xp: number;
  /** ISO date → number of tasks completed that day (drives streak + ring). */
  completedByDay: Record<string, number>;
  /** Task open in the detail drawer, or null. */
  selectedTaskId: string | null;
  /** Incremented to ask the capture bar to grab focus. */
  captureTick: number;
  /** Task attached to the running focus session, or null. */
  focusTaskId: string | null;
  /** Finished Pomodoro sessions — the journal of the Work Log view. */
  focusSessions: FocusSession[];

  addTask: (input: AddTaskInput) => Task;
  updateTask: (id: string, patch: Partial<Omit<Task, "id" | "xpAwarded">>) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  /** Re-assign `order` from an array of task ids in their new sequence. */
  reorderTasks: (orderedIds: string[]) => void;
  moveTask: (taskId: string, listId: string) => void;

  addSubtask: (taskId: string, title: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  updateSubtask: (taskId: string, subtaskId: string, patch: Partial<Subtask>) => void;
  deleteSubtask: (taskId: string, subtaskId: string) => void;

  updateNotes: (taskId: string, notes: NoteBlock[]) => void;

  addList: (input: { name: string; emoji?: string; color?: string }) => List;
  updateList: (id: string, patch: Partial<Omit<List, "id">>) => void;
  deleteList: (id: string) => void;

  selectTask: (id: string | null) => void;
  triggerCapture: () => void;
  setFocusTask: (id: string | null) => void;
  /** Record a finished focus session into the work log. */
  logFocusSession: (session: FocusSession) => void;
  /** Remove a single focus session from the work log. */
  deleteFocusSession: (id: string) => void;
  addXp: (n: number) => void;
}

const makeTask = (input: AddTaskInput, order: number): Task => ({
  id: uid(),
  title: input.title.trim(),
  listId: input.listId ?? "inbox",
  due: input.due ?? null,
  priority: input.priority ?? 0,
  subtasks: [],
  notes: [],
  completedAt: null,
  estimateMinutes: input.estimateMinutes ?? null,
  createdAt: nowISO(),
  order,
  xpAwarded: 0,
});

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      tasks: [],
      lists: [],
      xp: 0,
      completedByDay: {},
      selectedTaskId: null,
      captureTick: 0,
      focusTaskId: null,
      focusSessions: [],

      addTask: (input) => {
        const { tasks } = get();
        const order = tasks.reduce((max, t) => Math.max(max, t.order), -1) + 1;
        const task = makeTask(input, order);
        set({ tasks: [...tasks, task] });
        return task;
      },

      updateTask: (id, patch) =>
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        })),

      toggleTask: (id) =>
        set((s) => {
          const task = s.tasks.find((t) => t.id === id);
          if (!task) return s;
          const today = todayISO();

          if (task.completedAt) {
            // Un-complete: refund the exact XP that was awarded.
            const day = task.completedAt.slice(0, 10);
            const dayCount = s.completedByDay[day] ?? 0;
            return {
              ...s,
              xp: Math.max(0, s.xp - task.xpAwarded),
              completedByDay:
                dayCount > 1
                  ? { ...s.completedByDay, [day]: dayCount - 1 }
                  : (() => {
                      const rest = { ...s.completedByDay };
                      delete rest[day];
                      return rest;
                    })(),
              tasks: s.tasks.map((t) =>
                t.id === id
                  ? { ...t, completedAt: null, xpAwarded: 0 }
                  : t,
              ),
            };
          }

          const streak = computeStreak(s.completedByDay, today);
          const gained = xpForTask({ ...task }, streak, today);
          return {
            ...s,
            xp: s.xp + gained,
            completedByDay: {
              ...s.completedByDay,
              [today]: (s.completedByDay[today] ?? 0) + 1,
            },
            tasks: s.tasks.map((t) =>
              t.id === id
                ? { ...t, completedAt: nowISO(), xpAwarded: gained }
                : t,
            ),
          };
        }),

      deleteTask: (id) =>
        set((s) => ({
          tasks: s.tasks.filter((t) => t.id !== id),
          selectedTaskId: s.selectedTaskId === id ? null : s.selectedTaskId,
          focusTaskId: s.focusTaskId === id ? null : s.focusTaskId,
        })),

      reorderTasks: (orderedIds) =>
        set((s) => {
          const orderMap = new Map(orderedIds.map((id, i) => [id, i]));
          return {
            tasks: s.tasks.map((t) =>
              orderMap.has(t.id) ? { ...t, order: orderMap.get(t.id)! } : t,
            ),
          };
        }),

      moveTask: (taskId, listId) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === taskId ? { ...t, listId } : t,
          ),
        })),

      addSubtask: (taskId, title) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  subtasks: [
                    ...t.subtasks,
                    { id: uid(), title: title.trim(), done: false },
                  ],
                }
              : t,
          ),
        })),

      toggleSubtask: (taskId, subtaskId) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  subtasks: t.subtasks.map((st) =>
                    st.id === subtaskId ? { ...st, done: !st.done } : st,
                  ),
                }
              : t,
          ),
        })),

      updateSubtask: (taskId, subtaskId, patch) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  subtasks: t.subtasks.map((st) =>
                    st.id === subtaskId ? { ...st, ...patch } : st,
                  ),
                }
              : t,
          ),
        })),

      deleteSubtask: (taskId, subtaskId) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === taskId
              ? { ...t, subtasks: t.subtasks.filter((st) => st.id !== subtaskId) }
              : t,
          ),
        })),

      updateNotes: (taskId, notes) =>
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === taskId ? { ...t, notes } : t)),
        })),

      addList: ({ name, emoji = "📁", color = "#007aff" }) => {
        const list: List = {
          id: uid(),
          name: name.trim(),
          emoji,
          color,
          order: useAppStore.getState().lists.length,
        };
        set((s) => ({ lists: [...s.lists, list] }));
        return list;
      },

      updateList: (id, patch) =>
        set((s) => ({
          lists: s.lists.map((l) => (l.id === id ? { ...l, ...patch } : l)),
        })),

      deleteList: (id) =>
        set((s) => ({
          lists: s.lists.filter((l) => l.id !== id),
          // Its tasks gently fall back into the Inbox.
          tasks: s.tasks.map((t) =>
            t.listId === id ? { ...t, listId: "inbox" } : t,
          ),
        })),

      selectTask: (id) => set({ selectedTaskId: id }),
      triggerCapture: () =>
        set((s) => ({ captureTick: s.captureTick + 1 })),
      setFocusTask: (id) => set({ focusTaskId: id }),
      logFocusSession: (session) =>
        set((s) => ({ focusSessions: [...s.focusSessions, session] })),
      deleteFocusSession: (id) =>
        set((s) => ({
          focusSessions: s.focusSessions.filter((fs) => fs.id !== id),
        })),
      addXp: (n) => set((s) => ({ xp: Math.max(0, s.xp + n) })),
    }),
    {
      name: "kaar-app-v1",
      partialize: (s) => ({
        tasks: s.tasks,
        lists: s.lists,
        xp: s.xp,
        completedByDay: s.completedByDay,
        focusSessions: s.focusSessions,
      }),
    },
  ),
);

/* ---------------------------------------------------------------------------
 * Selectors — pure, derived state. Never stored.
 * ------------------------------------------------------------------------- */

const byOrder = (a: Task, b: Task) => a.order - b.order;
const open = (t: Task) => !t.completedAt;

export function selectTodayGroups(
  state: Pick<AppState, "tasks">,
  today: string = todayISO(),
): { overdue: Task[]; today: Task[]; doneToday: Task[] } {
  const overdue: Task[] = [];
  const todayTasks: Task[] = [];
  const doneToday: Task[] = [];
  for (const t of state.tasks) {
    if (t.completedAt) {
      if (t.completedAt.slice(0, 10) === today) doneToday.push(t);
    } else if (isOverdue(t.due, today)) {
      overdue.push(t);
    } else if (t.due === today) {
      todayTasks.push(t);
    }
  }
  return {
    overdue: overdue.sort(byOrder),
    today: todayTasks.sort(byOrder),
    doneToday: doneToday.sort(byOrder),
  };
}

export interface UpcomingDay {
  iso: string;
  tasks: Task[];
}

/** Rolling 7-day view: today … today+6. */
export function selectUpcomingDays(
  state: Pick<AppState, "tasks">,
  today: string = todayISO(),
  days = 7,
): UpcomingDay[] {
  const out: UpcomingDay[] = [];
  for (let i = 0; i < days; i++) {
    const iso = addDaysISO(today, i);
    out.push({
      iso,
      tasks: state.tasks
        .filter((t) => open(t) && t.due === iso)
        .sort(byOrder),
    });
  }
  return out;
}

export function selectInbox(
  state: Pick<AppState, "tasks">,
): { open: Task[]; done: Task[] } {
  const inInbox = state.tasks.filter((t) => t.listId === "inbox");
  return {
    open: inInbox.filter(open).sort(byOrder),
    done: inInbox
      .filter((t) => !open(t))
      .sort((a, b) => (a.completedAt! < b.completedAt! ? 1 : -1)),
  };
}

export function selectListTasks(
  state: Pick<AppState, "tasks">,
  listId: string,
): { open: Task[]; done: Task[] } {
  const inList = state.tasks.filter((t) => t.listId === listId);
  return {
    open: inList.filter(open).sort(byOrder),
    done: inList
      .filter((t) => !open(t))
      .sort((a, b) => (a.completedAt! < b.completedAt! ? 1 : -1)),
  };
}

/**
 * The task sequence behind a drag-and-drop droppable id. The DragDropContext
 * uses it to write back a new `order` after a drag.
 */
export function selectDroppableTasks(
  state: Pick<AppState, "tasks">,
  droppableId: string,
  today: string = todayISO(),
): Task[] {
  if (droppableId === "today:overdue") return selectTodayGroups(state, today).overdue;
  if (droppableId === "today:today") return selectTodayGroups(state, today).today;
  if (droppableId === "today:done") return selectTodayGroups(state, today).doneToday;
  if (droppableId === "inbox:open") return selectInbox(state).open;
  if (droppableId === "inbox:done") return selectInbox(state).done;
  if (droppableId === "completed") return selectCompleted(state);
  if (droppableId.startsWith("upcoming:")) {
    const iso = droppableId.slice("upcoming:".length);
    return state.tasks.filter((t) => !t.completedAt && t.due === iso).sort(byOrder);
  }
  if (droppableId.startsWith("completed:")) {
    const iso = droppableId.slice("completed:".length);
    return state.tasks
      .filter((t) => t.completedAt?.slice(0, 10) === iso)
      .sort((a, b) => (a.completedAt! < b.completedAt! ? 1 : -1));
  }
  if (droppableId.startsWith("listdone:")) {
    const listId = droppableId.slice("listdone:".length);
    return selectListTasks(state, listId).done;
  }
  if (droppableId.startsWith("list:")) {
    const listId = droppableId.slice("list:".length);
    return selectListTasks(state, listId).open;
  }
  return [];
}

export function selectCompleted(
  state: Pick<AppState, "tasks">,
): Task[] {
  return state.tasks
    .filter((t) => !open(t))
    .sort((a, b) => (a.completedAt! < b.completedAt! ? 1 : -1));
}

/** Tasks for any view as one flat open list (used for keyboard navigation). */
export function selectTasksForView(
  state: Pick<AppState, "tasks">,
  view: ViewId,
  today: string = todayISO(),
): Task[] {
  if (view === "today") {
    const g = selectTodayGroups(state, today);
    return [...g.overdue, ...g.today];
  }
  if (view === "inbox") return selectInbox(state).open;
  if (view === "upcoming")
    return selectUpcomingDays(state, today).flatMap((d) => d.tasks);
  if (view === "completed") return selectCompleted(state);
  if (view === "log") return [];
  return selectListTasks(state, view.slice(5)).open;
}

/** Today's ring: done today / (done today + still open & due today or overdue). */
export function selectTodayProgress(
  state: Pick<AppState, "tasks">,
  today: string = todayISO(),
): { done: number; total: number } {
  const done = state.tasks.filter(
    (t) => t.completedAt?.slice(0, 10) === today,
  ).length;
  const openDue = state.tasks.filter(
    (t) => !t.completedAt && t.due !== null && t.due <= today,
  ).length;
  return { done, total: done + openDue };
}

export function selectStreak(
  state: Pick<AppState, "completedByDay">,
  today: string = todayISO(),
): number {
  return computeStreak(state.completedByDay, today);
}

export function selectLevel(state: Pick<AppState, "xp">) {
  return levelFromXp(state.xp);
}

export function selectTaskById(
  state: Pick<AppState, "tasks">,
  id: string | null,
): Task | undefined {
  return id ? state.tasks.find((t) => t.id === id) : undefined;
}

export function selectListById(
  state: Pick<AppState, "lists">,
  id: string | null,
): List | undefined {
  return id ? state.lists.find((l) => l.id === id) : undefined;
}

/** Reset to a pristine state (used by tests). */
export function __resetForTests(): void {
  useAppStore.setState({
    tasks: [],
    lists: [],
    xp: 0,
    completedByDay: {},
    selectedTaskId: null,
    captureTick: 0,
    focusTaskId: null,
    focusSessions: [],
  });
}
