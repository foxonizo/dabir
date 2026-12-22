import { Draggable } from "@hello-pangea/dnd";
import { CalendarDays, CheckSquare } from "lucide-react";
import type { Task } from "../types";
import { useT } from "../i18n";
import { formatDue, isOverdue, todayISO } from "../lib/dates";
import { PRIORITY_COLORS } from "../lib/constants";
import { playPop } from "../lib/sound";
import { selectListById, useAppStore } from "../store/useAppStore";
import { useSettings } from "../store/useSettingsStore";
import { Checkbox } from "./Checkbox";

interface TaskRowProps {
  task: Task;
  index: number;
  /** Show the list chip (used in Today / Upcoming views). */
  showList?: boolean;
  /** Dimmed, struck-through presentation for completed groups. */
  dimmed?: boolean;
}

export function TaskRow({ task, index, showList = false, dimmed = false }: TaskRowProps) {
  const t = useT();
  const lang = useSettings((s) => s.lang);
  const soundOn = useSettings((s) => s.soundOn);

  const toggleTask = useAppStore((s) => s.toggleTask);
  const selectTask = useAppStore((s) => s.selectTask);
  const lists = useAppStore((s) => s.lists);

  const today = todayISO();
  const overdue = !task.completedAt && isOverdue(task.due, today);
  const list = selectListById({ lists }, task.listId === "inbox" ? null : task.listId);
  const subtaskTotal = task.subtasks.length;
  const subtaskDone = task.subtasks.filter((st) => st.done).length;

  const handleToggle = () => {
    if (!task.completedAt && soundOn) playPop();
    toggleTask(task.id);
  };

  const openDrawer = () => selectTask(task.id);

  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          tabIndex={0}
          role="button"
          aria-label={task.title}
          onKeyDown={(e) => {
            if (e.target !== e.currentTarget) return;
            if (e.code === "Space") {
              e.preventDefault();
              handleToggle();
            }
            if (e.key === "Enter") openDrawer();
          }}
          className={`group flex items-center gap-3 rounded-2xl border px-3 py-[11px] transition-colors ${
            snapshot.isDragging
              ? "border-hairline-strong bg-card shadow-lift"
              : dimmed
                ? "border-transparent hover:border-hairline hover:bg-card/60"
                : "border-transparent hover:border-hairline hover:bg-card"
          }`}
        >
          <Checkbox
            checked={!!task.completedAt}
            onToggle={handleToggle}
            label={task.title}
          />

          <button
            type="button"
            onClick={openDrawer}
            className={`bidi min-w-0 flex-1 truncate text-start text-[13.5px] font-medium ${
              task.completedAt || dimmed
                ? "text-ink-faint line-through decoration-ink-faint/60"
                : "text-ink"
            }`}
            dir="auto"
          >
            {task.title}
          </button>

          <div className="flex shrink-0 items-center gap-2">
            {subtaskTotal > 0 && (
              <span className="flex items-center gap-1 text-[11px] font-medium tabular-nums text-ink-faint">
                <CheckSquare size={11} strokeWidth={2.2} />
                {subtaskDone}/{subtaskTotal}
              </span>
            )}
            {task.due && (
              <span
                className={`flex items-center gap-1 text-[11px] font-medium ${
                  overdue ? "text-danger" : "text-ink-faint"
                }`}
              >
                <CalendarDays size={11} strokeWidth={2.2} />
                {formatDue(task.due, lang, today)}
              </span>
            )}
            {PRIORITY_COLORS[task.priority] && (
              <span
                className="h-[8px] w-[8px] rounded-full"
                style={{ background: PRIORITY_COLORS[task.priority]! }}
                aria-label={t("priority")}
              />
            )}
            {showList && task.listId !== "inbox" && (
              <span className="flex items-center gap-1 text-[11px] font-medium text-ink-faint">
                {list?.emoji}
                <span dir="auto" className="bidi max-w-[90px] truncate">
                  {list?.name}
                </span>
              </span>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
}
