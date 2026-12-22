import { useState } from "react";
import type { ViewId } from "../types";
import { useT } from "../i18n";
import { dayHeading, todayISO } from "../lib/dates";
import {
  selectCompleted,
  selectInbox,
  selectListTasks,
  selectTodayGroups,
  selectUpcomingDays,
  useAppStore,
} from "../store/useAppStore";
import { useSettings } from "../store/useSettingsStore";
import { TaskList } from "../components/TaskList";
import { EmptyState } from "../components/EmptyState";
import { CalendarDays, CheckCircle2, Inbox as InboxIcon, Sun } from "lucide-react";

/** Everything the main pane shows below the capture bar. */
export function ViewContent({ view }: { view: ViewId }) {
  const tasks = useAppStore((s) => s.tasks);

  if (view === "today") return <TodayView tasks={tasks} />;
  if (view === "inbox") return <InboxView />;
  if (view === "upcoming") return <UpcomingView tasks={tasks} />;
  if (view === "completed") return <CompletedView />;
  return <ListView listId={view.slice("list:".length)} />;
}

/* --------------------------------------------------------------------------- */

function TodayView({ tasks }: { tasks: ReturnType<typeof useAppStore.getState>["tasks"] }) {
  const t = useT();
  const today = todayISO();
  const g = selectTodayGroups({ tasks }, today);

  if (g.overdue.length + g.today.length + g.doneToday.length === 0) {
    return (
      <EmptyState icon={<Sun size={20} strokeWidth={1.8} />} title={t("emptyTodayTitle")} sub={t("emptyTodaySub")} />
    );
  }

  return (
    <>
      <TaskList
        droppableId="today:overdue"
        tasks={g.overdue}
        title={t("overdue")}
        titleClassName="text-danger"
        showList
      />
      <TaskList
        droppableId="today:today"
        tasks={g.today}
        title={t("todayGroup")}
        showList
      />
      <TaskList droppableId="today:done" tasks={g.doneToday} dimmed />
    </>
  );
}

/* --------------------------------------------------------------------------- */

function InboxView() {
  const t = useT();
  const tasks = useAppStore((s) => s.tasks);
  const inbox = selectInbox({ tasks });
  const [showDone, setShowDone] = useState(false);

  if (inbox.open.length === 0 && inbox.done.length === 0) {
    return (
      <EmptyState icon={<InboxIcon size={20} strokeWidth={1.8} />} title={t("emptyInboxTitle")} sub={t("emptyInboxSub")} />
    );
  }

  return (
    <>
      <TaskList droppableId="inbox:open" tasks={inbox.open} />
      {inbox.done.length > 0 && (
        <>
          <button
            type="button"
            onClick={() => setShowDone((v) => !v)}
            className="mt-3 flex items-center gap-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-faint transition-colors hover:text-ink-soft"
          >
            {t(showDone ? "hideCompleted" : "showCompleted")}
            <span className="tabular-nums">{inbox.done.length}</span>
          </button>
          {showDone && <TaskList droppableId="inbox:done" tasks={inbox.done} dimmed />}
        </>
      )}
    </>
  );
}

/* --------------------------------------------------------------------------- */

function UpcomingView({ tasks }: { tasks: ReturnType<typeof useAppStore.getState>["tasks"] }) {
  const t = useT();
  const lang = useSettings((s) => s.lang);
  const today = todayISO();
  const days = selectUpcomingDays({ tasks }, today);

  if (days.every((d) => d.tasks.length === 0)) {
    return (
      <EmptyState icon={<CalendarDays size={20} strokeWidth={1.8} />} title={t("emptyUpcomingTitle")} sub={t("emptyUpcomingSub")} />
    );
  }

  return (
    <>
      {days.map((d) => (
        <TaskList
          key={d.iso}
          droppableId={`upcoming:${d.iso}`}
          tasks={d.tasks}
          title={d.iso === today ? t("todayGroup") : dayHeading(d.iso, lang)}
          showList
        />
      ))}
    </>
  );
}

/* --------------------------------------------------------------------------- */

interface CompletedGroup {
  iso: string;
  tasks: ReturnType<typeof useAppStore.getState>["tasks"];
}

function CompletedView() {
  const t = useT();
  const lang = useSettings((s) => s.lang);
  const tasks = useAppStore((s) => s.tasks);
  const completed = selectCompleted({ tasks });

  if (completed.length === 0) {
    return (
      <EmptyState icon={<CheckCircle2 size={20} strokeWidth={1.8} />} title={t("emptyCompletedTitle")} sub={t("emptyCompletedSub")} />
    );
  }

  const byDay = new Map<string, CompletedGroup["tasks"]>();
  for (const task of completed) {
    const iso = task.completedAt!.slice(0, 10);
    const arr = byDay.get(iso) ?? [];
    arr.push(task);
    byDay.set(iso, arr);
  }

  return (
    <>
      {[...byDay.entries()].map(([iso, dayTasks]) => (
        <TaskList
          key={iso}
          droppableId={`completed:${iso}`}
          tasks={dayTasks}
          title={dayHeading(iso, lang)}
          dimmed
        />
      ))}
    </>
  );
}

/* --------------------------------------------------------------------------- */

function ListView({ listId }: { listId: string }) {
  const t = useT();
  const tasks = useAppStore((s) => s.tasks);
  const [showDone, setShowDone] = useState(false);
  const { open, done } = selectListTasks({ tasks }, listId);

  if (open.length === 0 && done.length === 0) {
    return (
      <EmptyState icon={<CheckCircle2 size={20} strokeWidth={1.8} />} title={t("emptyListTitle")} sub={t("emptyListSub")} />
    );
  }

  return (
    <>
      <TaskList droppableId={`list:${listId}`} tasks={open} />
      {done.length > 0 && (
        <>
          <button
            type="button"
            onClick={() => setShowDone((v) => !v)}
            className="mt-3 flex items-center gap-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-ink-faint transition-colors hover:text-ink-soft"
          >
            {t(showDone ? "hideCompleted" : "showCompleted")}
            <span className="tabular-nums">{done.length}</span>
          </button>
          {showDone && <TaskList droppableId={`listdone:${listId}`} tasks={done} dimmed />}
        </>
      )}
    </>
  );
}
