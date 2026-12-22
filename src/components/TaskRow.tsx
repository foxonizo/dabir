import { useState } from "react";
import { Draggable } from "@hello-pangea/dnd";
import {
  CalendarDays,
  CheckSquare,
  Clock,
  Play,
  Square,
  Trash2,
} from "lucide-react";
import type { Task } from "../types";
import { useT } from "../i18n";
import { formatDue, isOverdue, todayISO } from "../lib/dates";
import { PRIORITY_COLORS } from "../lib/constants";
import { playPop } from "../lib/sound";
import { selectListById, useAppStore } from "../store/useAppStore";
import { useSettings } from "../store/useSettingsStore";
import { Checkbox } from "./Checkbox";
import { Popover } from "./Popover";

const ESTIMATE_OPTIONS = [15, 30, 45, 60, 90, 120];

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
  const deleteTask = useAppStore((s) => s.deleteTask);
  const updateTask = useAppStore((s) => s.updateTask);
  const selectTask = useAppStore((s) => s.selectTask);
  const lists = useAppStore((s) => s.lists);
  const focusTaskId = useAppStore((s) => s.focusTaskId);
  const setFocusTask = useAppStore((s) => s.setFocusTask);

  const [estimateOpen, setEstimateOpen] = useState(false);

  const today = todayISO();
  const overdue = !task.completedAt && isOverdue(task.due, today);
  const list = selectListById({ lists }, task.listId === "inbox" ? null : task.listId);
  const subtaskTotal = task.subtasks.length;
  const subtaskDone = task.subtasks.filter((st) => st.done).length;
  const estimate = task.estimateMinutes ?? null;
  const isOpen = !task.completedAt && !dimmed;
  const isFocusing = focusTaskId === task.id;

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

          <div className="flex shrink-0 items-center gap-1.5">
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

            {/* Estimate */}
            {isOpen ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setEstimateOpen((v) => !v);
                  }}
                  onMouseDown={(e) => e.stopPropagation()}
                  title={t("estimate")}
                  aria-label={t("estimate")}
                  className={`flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-medium transition-colors ${
                    estimate !== null
                      ? "border-accent/40 bg-accent/10 text-accent"
                      : "border-hairline text-ink-faint hover:border-hairline-strong hover:text-ink"
                  }`}
                >
                  <Clock size={11} strokeWidth={2.2} />
                  {estimate !== null
                    ? t("estimateShort", { n: estimate })
                    : t("estimate")}
                </button>
                <Popover
                  open={estimateOpen}
                  onClose={() => setEstimateOpen(false)}
                  className="top-full mt-1 end-0 w-[150px] p-1.5"
                >
                  {ESTIMATE_OPTIONS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateTask(task.id, { estimateMinutes: m });
                        setEstimateOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-[12.5px] transition-colors ${
                        estimate === m
                          ? "bg-accent/10 text-accent"
                          : "text-ink hover:bg-card-hover"
                      }`}
                    >
                      {t("estimateShort", { n: m })}
                    </button>
                  ))}
                  {estimate !== null && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateTask(task.id, { estimateMinutes: null });
                        setEstimateOpen(false);
                      }}
                      className="mt-1 w-full rounded-lg border-t border-hairline px-2.5 py-1.5 text-start text-[12px] text-ink-soft transition-colors hover:bg-card-hover"
                    >
                      {t("estimateClear")}
                    </button>
                  )}
                </Popover>
              </div>
            ) : estimate !== null ? (
              <span className="flex items-center gap-1 text-[11px] font-medium text-ink-faint">
                <Clock size={11} strokeWidth={2.2} />
                {t("estimateShort", { n: estimate })}
              </span>
            ) : null}

            {/* Start / Stop focus */}
            {isOpen && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setFocusTask(isFocusing ? null : task.id);
                }}
                title={isFocusing ? t("focusStop") : t("start")}
                aria-label={isFocusing ? t("focusStop") : t("start")}
                aria-pressed={isFocusing}
                className={`grid h-6 w-6 place-items-center rounded-lg border transition-colors ${
                  isFocusing
                    ? "border-accent bg-accent text-white"
                    : "border-hairline text-ink-faint hover:border-accent hover:text-accent"
                }`}
              >
                {isFocusing ? (
                  <Square size={10} strokeWidth={2.4} />
                ) : (
                  <Play size={11} strokeWidth={2.4} />
                )}
              </button>
            )}

            {/* Delete — every task is deletable */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                deleteTask(task.id);
              }}
              title={t("delete")}
              aria-label={t("deleteTask")}
              className="grid h-6 w-6 place-items-center rounded-lg text-ink-faint transition-colors hover:bg-danger/10 hover:text-danger"
            >
              <Trash2 size={12} strokeWidth={2.2} />
            </button>
          </div>
        </div>
      )}
    </Draggable>
  );
}
