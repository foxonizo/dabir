import { useLayoutEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Timer, Trash2, X } from "lucide-react";
import type { Priority, Task } from "../types";
import { useT } from "../i18n";
import { formatFullDate } from "../lib/dates";
import { playPop } from "../lib/sound";
import { useAppStore } from "../store/useAppStore";
import { useSettings } from "../store/useSettingsStore";
import { DueChip, EstimateChip, PriorityChip, ListChip } from "./chips";
import { NoteBlocks } from "./NoteBlocks";

/** A textarea that always fits its content. */
function AutoTextarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = `${el.scrollHeight}px`;
  }, [props.value]);
  return <textarea ref={ref} rows={1} {...props} />;
}

function SectionLabel({ children }: { children: string }) {
  return (
    <h3 className="mb-2 mt-6 text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
      {children}
    </h3>
  );
}

interface TaskDrawerProps {
  task: Task;
}

/**
 * The sleek, airy slide-over drawer. No popups — a calm panel gliding
 * in from the window's inline end, Esc (or the backdrop) to dismiss.
 */
export function TaskDrawer({ task }: TaskDrawerProps) {
  const t = useT();
  const lang = useSettings((s) => s.lang);
  const dir = lang === "fa" ? "rtl" : "ltr";
  const soundOn = useSettings((s) => s.soundOn);

  const updateTask = useAppStore((s) => s.updateTask);
  const selectTask = useAppStore((s) => s.selectTask);
  const deleteTask = useAppStore((s) => s.deleteTask);
  const addSubtask = useAppStore((s) => s.addSubtask);
  const toggleSubtask = useAppStore((s) => s.toggleSubtask);
  const updateSubtask = useAppStore((s) => s.updateSubtask);
  const deleteSubtask = useAppStore((s) => s.deleteSubtask);
  const setFocusTask = useAppStore((s) => s.setFocusTask);
  const focusTaskId = useAppStore((s) => s.focusTaskId);

  const [subtaskDraft, setSubtaskDraft] = useState("");
  const [deleteArmed, setDeleteArmed] = useState(false);

  const close = () => selectTask(null);
  const isFocusing = focusTaskId === task.id;

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        onClick={close}
        className="fixed inset-0 z-40 bg-black/25"
        aria-hidden
      />
      <motion.aside
        role="dialog"
        aria-label={task.title}
        initial={{ x: dir === "rtl" ? "-100%" : "100%" }}
        animate={{ x: 0 }}
        exit={{ x: dir === "rtl" ? "-100%" : "100%" }}
        transition={{ type: "spring", stiffness: 380, damping: 38 }}
        className="fixed inset-y-0 end-0 z-50 flex w-[440px] max-w-[92vw] flex-col overflow-y-auto border-s border-hairline bg-card shadow-lift"
      >
        <div className="flex items-center justify-between px-5 pt-4">
          <button
            type="button"
            onClick={() => setFocusTask(isFocusing ? null : task.id)}
            aria-pressed={isFocusing}
            className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
              isFocusing
                ? "border-accent/40 bg-accent/10 text-accent"
                : "border-hairline text-ink-soft hover:border-hairline-strong hover:text-ink"
            }`}
          >
            <Timer size={12} strokeWidth={2.2} />
            {isFocusing ? t("focusStop") : t("focusStart")}
          </button>
          <button
            type="button"
            aria-label={t("close")}
            onClick={close}
            className="grid h-7 w-7 place-items-center rounded-lg text-ink-faint transition-colors hover:bg-card-hover hover:text-ink"
          >
            <X size={15} strokeWidth={2.2} />
          </button>
        </div>

        <div className="flex-1 px-6 pb-8">
          {/* Title */}
          <AutoTextarea
            dir="auto"
            value={task.title}
            aria-label={task.title}
            onChange={(e) => updateTask(task.id, { title: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                (e.target as HTMLTextAreaElement).blur();
              }
            }}
            className="bidi mt-3 w-full resize-none bg-transparent text-[19px] font-bold leading-snug text-ink placeholder:text-ink-faint"
            placeholder={t("addTask")}
          />

          {/* Chips */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <DueChip due={task.due} onPick={(due) => updateTask(task.id, { due })} />
            <PriorityChip
              priority={task.priority}
              onPick={(priority: Priority) => updateTask(task.id, { priority })}
            />
            <ListChip listId={task.listId} onPick={(listId) => updateTask(task.id, { listId })} />
            <EstimateChip
              estimate={task.estimateMinutes ?? null}
              onPick={(estimateMinutes) => updateTask(task.id, { estimateMinutes })}
            />
          </div>

          {/* Subtasks */}
          <SectionLabel>{t("subtasks")}</SectionLabel>
          <div className="space-y-1">
            {task.subtasks.map((st) => (
              <div key={st.id} className="group flex items-center gap-2.5 rounded-xl px-1 py-1 hover:bg-canvas/60">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={st.done}
                  onClick={() => {
                    if (!st.done && soundOn) playPop();
                    toggleSubtask(task.id, st.id);
                  }}
                  className={`grid h-[15px] w-[15px] shrink-0 place-items-center rounded-[5px] border transition-colors ${
                    st.done ? "border-accent bg-accent" : "border-hairline-strong hover:border-accent"
                  }`}
                >
                  {st.done && (
                    <svg width="8" height="8" viewBox="0 0 12 12" fill="none">
                      <path
                        d="M1.5 6.5 4.5 9.5 10.5 2.5"
                        stroke="#fff"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </button>
                <input
                  dir="auto"
                  value={st.title}
                  onChange={(e) => updateSubtask(task.id, st.id, { title: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      setSubtaskDraft("");
                      (e.target as HTMLInputElement).blur();
                      const input = document.querySelector<HTMLInputElement>(
                        "[data-subtask-draft]",
                      );
                      input?.focus();
                    }
                    if (e.key === "Backspace" && st.title === "") {
                      e.preventDefault();
                      deleteSubtask(task.id, st.id);
                    }
                  }}
                  className={`bidi w-full bg-transparent text-[13px] ${
                    st.done ? "text-ink-faint line-through" : "text-ink"
                  }`}
                />
                <button
                  type="button"
                  aria-label={t("deleteTask")}
                  onClick={() => deleteSubtask(task.id, st.id)}
                  className="grid h-6 w-6 shrink-0 place-items-center rounded-lg text-ink-faint opacity-0 transition-opacity hover:text-danger group-hover:opacity-100"
                >
                  <X size={12} strokeWidth={2.4} />
                </button>
              </div>
            ))}
            <div className="flex items-center gap-2.5 rounded-xl px-1 py-1">
              <Plus size={13} strokeWidth={2.2} className="shrink-0 text-ink-faint" />
              <input
                data-subtask-draft
                dir="auto"
                value={subtaskDraft}
                onChange={(e) => setSubtaskDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && subtaskDraft.trim()) {
                    addSubtask(task.id, subtaskDraft);
                    setSubtaskDraft("");
                  }
                }}
                placeholder={t("addSubtask")}
                className="bidi w-full bg-transparent text-[13px] text-ink placeholder:text-ink-faint"
              />
            </div>
          </div>

          {/* Notes */}
          <SectionLabel>{t("notes")}</SectionLabel>
          <NoteBlocks taskId={task.id} notes={task.notes} />

          {/* Footer */}
          <div className="mt-8 flex items-center justify-between border-t border-hairline pt-4">
            <span className="text-[11px] text-ink-faint">
              {t("createdLabel", { date: formatFullDate(task.createdAt.slice(0, 10), lang) })}
            </span>
            <button
              type="button"
              onClick={() => {
                if (!deleteArmed) {
                  setDeleteArmed(true);
                  window.setTimeout(() => setDeleteArmed(false), 2600);
                  return;
                }
                deleteTask(task.id);
              }}
              className={`flex items-center gap-1.5 rounded-lg px-2 py-1 text-[12px] font-medium transition-colors ${
                deleteArmed
                  ? "bg-danger text-white"
                  : "text-ink-faint hover:bg-danger/10 hover:text-danger"
              }`}
            >
              <Trash2 size={12} strokeWidth={2.2} />
              {deleteArmed ? t("deleteTaskConfirm") : t("deleteTask")}
            </button>
          </div>
        </div>
      </motion.aside>
    </>
  );
}
