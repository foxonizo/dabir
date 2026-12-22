import { useState } from "react";
import type { FocusSession, ViewId } from "../types";
import { useT } from "../i18n";
import { dayHeading, todayISO } from "../lib/dates";
import { formatEstimate } from "../lib/estimate";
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
import { ReportDialog } from "../components/ReportDialog";
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  Inbox as InboxIcon,
  NotebookPen,
  Sun,
  Timer,
  Trash2,
} from "lucide-react";

/** Everything the main pane shows below the capture bar. */
export function ViewContent({ view }: { view: ViewId }) {
  const tasks = useAppStore((s) => s.tasks);

  if (view === "today") return <TodayView tasks={tasks} />;
  if (view === "inbox") return <InboxView />;
  if (view === "upcoming") return <UpcomingView tasks={tasks} />;
  if (view === "completed") return <CompletedView />;
  if (view === "log") return <LogView />;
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

/* --------------------------------------------------------------------------- */

interface LogDay {
  tasks: ReturnType<typeof useAppStore.getState>["tasks"];
  sessions: FocusSession[];
}

/**
 * The Work Log — a calm, day-by-day journal of what was actually done:
 * completed tasks (with their completion time) and finished focus
 * sessions. The reason دبیر keeps running in the tray when the window
 * is closed.
 */
function LogView() {
  const t = useT();
  const lang = useSettings((s) => s.lang);
  const tasks = useAppStore((s) => s.tasks);
  const focusSessions = useAppStore((s) => s.focusSessions);
  const deleteTask = useAppStore((s) => s.deleteTask);
  const deleteFocusSession = useAppStore((s) => s.deleteFocusSession);
  const [reportOpen, setReportOpen] = useState(false);

  const completed = tasks.filter((x) => x.completedAt);

  const reportButton = (
    <div className="flex justify-end px-3 pt-3">
      <button
        type="button"
        onClick={() => setReportOpen(true)}
        className="flex items-center gap-1.5 rounded-full border border-hairline bg-card px-3 py-1.5 text-[12px] font-semibold text-ink-soft transition-colors hover:border-accent hover:text-accent"
      >
        <FileText size={13} strokeWidth={2.2} />
        {t("report")}
      </button>
    </div>
  );

  if (completed.length === 0 && focusSessions.length === 0) {
    return (
      <>
        {reportButton}
        <EmptyState
          icon={<NotebookPen size={20} strokeWidth={1.8} />}
          title={t("emptyLogTitle")}
          sub={t("emptyLogSub")}
        />
        {reportOpen && <ReportDialog onClose={() => setReportOpen(false)} />}
      </>
    );
  }

  const byDay = new Map<string, LogDay>();
  for (const task of completed) {
    const iso = task.completedAt!.slice(0, 10);
    const day = byDay.get(iso) ?? { tasks: [], sessions: [] };
    day.tasks.push(task);
    byDay.set(iso, day);
  }
  for (const session of focusSessions) {
    const day = byDay.get(session.date) ?? { tasks: [], sessions: [] };
    day.sessions.push(session);
    byDay.set(session.date, day);
  }

  const timeOf = (isoDateTime: string) => {
    try {
      return new Intl.DateTimeFormat(lang === "fa" ? "fa-IR" : "en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(new Date(isoDateTime));
    } catch {
      return "";
    }
  };

  return (
    <>
      {reportButton}
      {[...byDay.entries()]
        .sort((a, b) => (a[0] < b[0] ? 1 : -1))
        .map(([iso, { tasks: dayTasks, sessions }]) => (
          <section key={iso} className="mb-4">
            <div className="flex items-baseline justify-between gap-3 px-3 pb-1.5 pt-3">
              <h3 dir="auto" className="text-[12.5px] font-semibold text-ink">
                {dayHeading(iso, lang)}
              </h3>
              <span className="text-[11px] font-medium text-ink-faint">
                {dayTasks.length === 1
                  ? t("logTasksOne")
                  : t("logTasksN", { n: dayTasks.length })}
                {" · "}
                {sessions.length === 1
                  ? t("logSessionsOne")
                  : t("logSessionsN", { n: sessions.length })}
              </span>
            </div>

            <div className="rounded-2xl border border-hairline bg-card px-2 py-1 shadow-soft">
              {dayTasks.map((task) => (
                <div
                  key={task.id}
                  className="group flex items-center gap-3 border-b border-hairline px-2 py-2 last:border-b-0"
                >
                  <CheckCircle2
                    size={14}
                    strokeWidth={2.2}
                    className="shrink-0 text-accent"
                  />
                  <span className="w-11 shrink-0 text-[11px] tabular-nums text-ink-faint">
                    {timeOf(task.completedAt!)}
                  </span>
                  <span
                    dir="auto"
                    className="bidi min-w-0 flex-1 truncate text-[13px] font-medium text-ink"
                  >
                    {task.title}
                  </span>
                  {task.estimateMinutes ? (
                    <span className="flex shrink-0 items-center gap-1 text-[10.5px] font-medium text-ink-faint">
                      <Clock size={11} strokeWidth={2.2} />
                      {formatEstimate(task.estimateMinutes, lang)}
                    </span>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => deleteTask(task.id)}
                    title={t("deleteTask")}
                    aria-label={t("deleteTask")}
                    className="grid h-6 w-6 shrink-0 place-items-center rounded-lg text-ink-faint transition-colors hover:bg-danger/10 hover:text-danger"
                  >
                    <Trash2 size={12} strokeWidth={2.2} />
                  </button>
                </div>
              ))}
              {sessions.map((session) => (
                <div
                  key={session.id}
                  className="group flex items-center gap-3 border-b border-hairline px-2 py-2 last:border-b-0"
                >
                  <Timer size={14} strokeWidth={2.2} className="shrink-0 text-accent" />
                  <span className="shrink-0 rounded-full bg-accent/10 px-2 py-0.5 text-[10.5px] font-semibold text-accent">
                    {t("focusMinutes", { n: session.minutes })}
                  </span>
                  <span
                    dir="auto"
                    className="bidi min-w-0 flex-1 truncate text-[13px] text-ink-soft"
                  >
                    {session.taskTitle}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteFocusSession(session.id)}
                    title={t("delete")}
                    aria-label={t("delete")}
                    className="grid h-6 w-6 shrink-0 place-items-center rounded-lg text-ink-faint transition-colors hover:bg-danger/10 hover:text-danger"
                  >
                    <Trash2 size={12} strokeWidth={2.2} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        ))}
      {reportOpen && <ReportDialog onClose={() => setReportOpen(false)} />}
    </>
  );
}
