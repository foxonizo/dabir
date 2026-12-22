import { useState } from "react";
import { Droppable } from "@hello-pangea/dnd";
import { motion } from "framer-motion";
import {
  CalendarDays,
  CheckCircle2,
  Inbox as InboxIcon,
  NotebookPen,
  Plus,
  Settings as SettingsIcon,
  Sparkles,
  Sun,
  Trash2,
} from "lucide-react";
import type { List, ViewId } from "../types";
import { useT } from "../i18n";
import { dayHeading, todayISO } from "../lib/dates";
import { LIST_COLORS, LIST_EMOJIS } from "../lib/constants";
import {
  selectInbox,
  selectStreak,
  selectTodayGroups,
  selectTodayProgress,
  selectUpcomingDays,
  selectCompleted,
  selectLevel,
  useAppStore,
} from "../store/useAppStore";
import { useSettings } from "../store/useSettingsStore";
import { ProgressRing } from "./ProgressRing";
import { Popover } from "./Popover";
import { StatsPopover } from "./StatsPopover";
import { SettingsPopover } from "./SettingsPopover";

interface SidebarProps {
  active: ViewId;
  onNavigate: (view: ViewId) => void;
}

export function Sidebar({ active, onNavigate }: SidebarProps) {
  const t = useT();
  const today = todayISO();
  const tasks = useAppStore((s) => s.tasks);
  const lists = useAppStore((s) => s.lists);
  const completedByDay = useAppStore((s) => s.completedByDay);
  const focusSessions = useAppStore((s) => s.focusSessions);
  const xp = useAppStore((s) => s.xp);
  const lang = useSettings((s) => s.lang);

  const todayGroups = selectTodayGroups({ tasks }, today);
  const inbox = selectInbox({ tasks });
  const upcoming = selectUpcomingDays({ tasks }, today);
  const completed = selectCompleted({ tasks });
  const progress = selectTodayProgress({ tasks }, today);
  const streak = selectStreak({ completedByDay }, today);
  const level = selectLevel({ xp });

  const todayCount = todayGroups.overdue.length + todayGroups.today.length;
  const upcomingCount = upcoming.reduce((n, d) => n + d.tasks.length, 0);

  const [statsOpen, setStatsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  const navItems: Array<{ id: ViewId; label: string; icon: typeof Sun; count: number }> = [
    { id: "today", label: t("today"), icon: Sun, count: todayCount },
    { id: "inbox", label: t("inbox"), icon: InboxIcon, count: inbox.open.length },
    { id: "upcoming", label: t("upcoming"), icon: CalendarDays, count: upcomingCount },
    { id: "completed", label: t("completed"), icon: CheckCircle2, count: completed.length },
    {
      id: "log",
      label: t("log"),
      icon: NotebookPen,
      count: completed.length + focusSessions.length,
    },
  ];

  return (
    <aside className="flex h-full w-[248px] shrink-0 flex-col border-e border-hairline bg-card/60">
      {/* Brand — draggable titlebar area */}
      <div
        data-tauri-drag-region
        className="flex items-center gap-2.5 px-4 pt-4 pb-2 select-none"
      >
        <div
          data-tauri-drag-region
          className="grid h-8 w-8 place-items-center rounded-[10px]"
          style={{
            background: "linear-gradient(135deg, var(--accent, #007aff), color-mix(in srgb, var(--accent, #007aff) 60%, #000))",
          }}
        >
          <svg width="15" height="15" viewBox="0 0 12 12" fill="none">
            <path
              d="M1.5 6.5 4.5 9.5 10.5 2.5"
              stroke="#fff"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div data-tauri-drag-region className="min-w-0">
          <div data-tauri-drag-region className="text-[15px] font-bold leading-tight tracking-tight text-ink">
            {t("appName")}
          </div>
          <div data-tauri-drag-region className="text-[10.5px] leading-tight text-ink-faint">
            {t("tagline")}
          </div>
        </div>
      </div>

      {/* Today ring */}
      <div className="px-4 pt-2 pb-3">
        <div className="flex items-center gap-3 rounded-2xl border border-hairline bg-card px-3.5 py-3">
          <ProgressRing
            progress={progress.total ? progress.done / progress.total : 0}
            size={38}
            stroke={3.6}
          >
            <span className="text-[11px] font-semibold tabular-nums text-ink">
              {progress.done}
            </span>
          </ProgressRing>
          <div className="min-w-0 leading-tight">
            <div className="text-[12px] font-semibold text-ink">
              {t("progressDone", { done: progress.done, total: progress.total })}
            </div>
            <div className="text-[10.5px] text-ink-faint">
              {streak > 0
                ? streak === 1
                  ? t("streakOne")
                  : t("streakDays", { n: streak })
                : lang === "fa"
                  ? dayHeading(today, "fa")
                  : dayHeading(today, "en")}
            </div>
          </div>
        </div>
      </div>

      {/* Views */}
      <nav className="px-2.5">
        {navItems.map(({ id, label, icon: Icon, count }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              className={`relative flex w-full items-center gap-2.5 rounded-xl px-2.5 py-[7px] text-[13px] font-medium transition-colors ${
                isActive ? "bg-accent/10 text-accent" : "text-ink-soft hover:bg-card-hover hover:text-ink"
              }`}
            >
              <Icon size={16} strokeWidth={2.1} className="shrink-0" />
              <span className="flex-1 text-start">{label}</span>
              {count > 0 && (
                <span
                  className={`text-[11px] font-semibold tabular-nums ${
                    id === "today" && todayGroups.overdue.length > 0 ? "text-danger" : "text-ink-faint"
                  }`}
                >
                  {count}
                </span>
              )}
              {isActive && (
                <motion.span
                  layoutId="nav-dot"
                  className="absolute start-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-full bg-accent"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Custom lists */}
      <div className="mt-4 flex items-center justify-between px-5 pb-1">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
          {t("lists")}
        </span>
        <button
          type="button"
          aria-label={t("newList")}
          onClick={() => setCreating(true)}
          className="grid h-5 w-5 place-items-center rounded-md text-ink-faint transition-colors hover:bg-card-hover hover:text-ink"
        >
          <Plus size={13} strokeWidth={2.4} />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2.5 pb-2">
        {lists.map((list) => (
          <SidebarListRow
            key={list.id}
            list={list}
            active={active === `list:${list.id}`}
            taskCount={tasks.filter((x) => x.listId === list.id && !x.completedAt).length}
            onNavigate={() => onNavigate(`list:${list.id}`)}
          />
        ))}
        {creating && (
          <NewListForm
            onDone={() => setCreating(false)}
          />
        )}
        {lists.length === 0 && !creating && (
          <p className="px-2.5 pt-2 text-[11.5px] leading-relaxed text-ink-faint">
            {t("newList")} · {t("deleteListHint").toLowerCase()}
          </p>
        )}
      </div>

      {/* Bottom — stats & settings */}
      <div className="relative border-t border-hairline p-2.5">
        <Popover
          open={statsOpen}
          onClose={() => setStatsOpen(false)}
          placement="up-start"
          className="w-[236px]"
        >
          <StatsPopover />
        </Popover>
        <Popover
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          placement="up-start"
          className="w-[236px]"
        >
          <SettingsPopover />
        </Popover>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setStatsOpen((v) => !v);
              setSettingsOpen(false);
            }}
            className="flex flex-1 items-center gap-2 rounded-xl px-2.5 py-2 text-[12.5px] font-semibold text-ink-soft transition-colors hover:bg-card-hover hover:text-ink"
          >
            <Sparkles size={14} strokeWidth={2.1} className="text-accent" />
            <span className="flex-1 text-start">
              {t("level")} {level.level} · {lang === "fa" ? level.titleFa : level.titleEn}
            </span>
          </button>
          <button
            type="button"
            aria-label={t("settings")}
            onClick={() => {
              setSettingsOpen((v) => !v);
              setStatsOpen(false);
            }}
            className="grid h-8 w-8 place-items-center rounded-xl text-ink-soft transition-colors hover:bg-card-hover hover:text-ink"
          >
            <SettingsIcon size={15} strokeWidth={2.1} />
          </button>
        </div>
      </div>
    </aside>
  );
}

/* --------------------------------------------------------------------------- */

function SidebarListRow({
  list,
  active,
  taskCount,
  onNavigate,
}: {
  list: List;
  active: boolean;
  taskCount: number;
  onNavigate: () => void;
}) {
  const t = useT();
  const deleteList = useAppStore((s) => s.deleteList);
  return (
    <Droppable droppableId={`move-list:${list.id}`}>
      {(provided, snapshot) => (
        <div
          role="button"
          tabIndex={0}
          ref={provided.innerRef}
          {...provided.droppableProps}
          onClick={onNavigate}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.code === "Space") {
              e.preventDefault();
              onNavigate();
            }
          }}
          className={`group relative flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-[7px] text-[13px] font-medium transition-colors ${
            snapshot.isDraggingOver
              ? "bg-accent/15 text-accent ring-1 ring-accent/40"
              : active
                ? "bg-accent/10 text-accent"
                : "text-ink-soft hover:bg-card-hover hover:text-ink"
          }`}
        >
          <span className="grid h-5 w-5 shrink-0 place-items-center rounded-md bg-card text-[13px]" style={{ boxShadow: `inset 0 0 0 1px ${list.color}33` }}>
            {list.emoji}
          </span>
          <span dir="auto" className="bidi flex-1 truncate text-start">
            {list.name}
          </span>
          <span
            className="h-[7px] w-[7px] shrink-0 rounded-full"
            style={{ background: list.color }}
            aria-hidden
          />
          {taskCount > 0 && (
            <span className="shrink-0 text-[11px] font-semibold tabular-nums text-ink-faint">
              {taskCount}
            </span>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              deleteList(list.id);
            }}
            title={t("deleteList")}
            aria-label={t("deleteList")}
            className="grid h-5 w-5 shrink-0 place-items-center rounded-md text-ink-faint opacity-0 transition-opacity hover:bg-danger/10 hover:text-danger group-hover:opacity-100 focus-visible:opacity-100"
          >
            <Trash2 size={11} strokeWidth={2.2} />
          </button>
          {provided.placeholder}
        </div>
      )}
    </Droppable>
  );
}

/* --------------------------------------------------------------------------- */

function NewListForm({ onDone }: { onDone: () => void }) {
  const t = useT();
  const addList = useAppStore((s) => s.addList);
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("📌");
  const [color, setColor] = useState(LIST_COLORS[0]);

  const submit = () => {
    if (!name.trim()) {
      onDone();
      return;
    }
    addList({ name, emoji, color });
    onDone();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      className="my-1 rounded-xl border border-hairline bg-card p-2.5 shadow-soft"
    >
      <input
        autoFocus
        dir="auto"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") submit();
          if (e.key === "Escape") onDone();
        }}
        placeholder={t("listNamePlaceholder")}
        className="w-full rounded-lg border border-hairline bg-transparent px-2 py-1.5 text-[12.5px] text-ink placeholder:text-ink-faint focus:border-accent"
      />
      <div className="mt-2 flex flex-wrap gap-1">
        {LIST_EMOJIS.map((e) => (
          <button
            key={e}
            type="button"
            onClick={() => setEmoji(e)}
            className={`grid h-6 w-6 place-items-center rounded-md text-[13px] transition-colors ${
              emoji === e ? "bg-accent/15 ring-1 ring-accent" : "hover:bg-card-hover"
            }`}
          >
            {e}
          </button>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between">
        <div className="flex gap-1.5">
          {LIST_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={c}
              onClick={() => setColor(c)}
              className={`h-4 w-4 rounded-full transition-transform ${
                color === c ? "scale-110 ring-2 ring-offset-1 ring-offset-card" : ""
              }`}
              style={{ background: c, boxShadow: color === c ? `0 0 0 1.5px ${c}` : undefined }}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={submit}
          className="rounded-lg bg-accent px-2.5 py-1 text-[11.5px] font-semibold text-white transition-opacity hover:opacity-85"
        >
          {t("createList")}
        </button>
      </div>
    </motion.div>
  );
}
