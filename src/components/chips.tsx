import { useState } from "react";
import { Calendar, Clock, Flag, FolderOpen } from "lucide-react";
import type { Priority } from "../types";
import { useT } from "../i18n";
import { addDaysISO, formatDue, todayISO } from "../lib/dates";
import { PRIORITY_COLORS } from "../lib/constants";
import { useAppStore } from "../store/useAppStore";
import { useSettings } from "../store/useSettingsStore";
import { Popover } from "./Popover";

/** Shared, self-contained chip menus for Due Date / Priority / List. */

export function DueChip({
  due,
  onPick,
}: {
  due: string | null;
  onPick: (iso: string | null) => void;
}) {
  const t = useT();
  const lang = useSettings((s) => s.lang);
  const today = todayISO();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
          due
            ? "border-accent/40 bg-accent/10 text-accent"
            : "border-hairline text-ink-soft hover:border-hairline-strong hover:text-ink"
        }`}
      >
        <Calendar size={12} strokeWidth={2.2} />
        {due ? formatDue(due, lang, today) : t("dueDate")}
      </button>
      <Popover
        open={open}
        onClose={() => setOpen(false)}
        className="top-full mt-1.5 start-0 w-[218px] p-2"
      >
        {Array.from({ length: 7 }, (_, i) => addDaysISO(today, i)).map((iso, i) => (
          <button
            key={iso}
            type="button"
            onClick={() => {
              onPick(iso);
              setOpen(false);
            }}
            className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-[12.5px] transition-colors ${
              due === iso ? "bg-accent/10 text-accent" : "text-ink hover:bg-card-hover"
            }`}
          >
            <span>{i === 0 ? t("today") : i === 1 ? t("tomorrow") : formatDue(iso, lang, today)}</span>
            <span className="text-[10.5px] text-ink-faint">{formatDue(iso, lang, today)}</span>
          </button>
        ))}
        {due && (
          <button
            type="button"
            onClick={() => {
              onPick(null);
              setOpen(false);
            }}
            className="mt-1 w-full rounded-lg px-2.5 py-1.5 text-[12.5px] text-ink-soft transition-colors hover:bg-card-hover"
          >
            {t("noDate")}
          </button>
        )}
      </Popover>
    </div>
  );
}

export function PriorityChip({
  priority,
  onPick,
}: {
  priority: Priority;
  onPick: (p: Priority) => void;
}) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const labels = [t("pNone"), t("pLow"), t("pMedium"), t("pHigh")];

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
          priority
            ? "border-accent/40 bg-accent/10 text-accent"
            : "border-hairline text-ink-soft hover:border-hairline-strong hover:text-ink"
        }`}
      >
        <Flag size={12} strokeWidth={2.2} />
        {labels[priority]}
        {PRIORITY_COLORS[priority] && (
          <span
            className="h-[7px] w-[7px] rounded-full"
            style={{ background: PRIORITY_COLORS[priority]! }}
          />
        )}
      </button>
      <Popover
        open={open}
        onClose={() => setOpen(false)}
        className="top-full mt-1.5 start-0 w-[160px] p-1.5"
      >
        {([0, 1, 2, 3] as Priority[]).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => {
              onPick(p);
              setOpen(false);
            }}
            className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-[12.5px] transition-colors ${
              priority === p ? "bg-accent/10 text-accent" : "text-ink hover:bg-card-hover"
            }`}
          >
            <span
              className="h-[9px] w-[9px] rounded-full border"
              style={{
                background: PRIORITY_COLORS[p] ?? "transparent",
                borderColor: PRIORITY_COLORS[p] ?? "var(--color-hairline-strong)",
              }}
            />
            {labels[p]}
          </button>
        ))}
      </Popover>
    </div>
  );
}

const ESTIMATE_OPTIONS = [15, 30, 45, 60, 90, 120];

export function EstimateChip({
  estimate,
  onPick,
}: {
  estimate: number | null;
  onPick: (minutes: number | null) => void;
}) {
  const t = useT();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
          estimate !== null
            ? "border-accent/40 bg-accent/10 text-accent"
            : "border-hairline text-ink-soft hover:border-hairline-strong hover:text-ink"
        }`}
      >
        <Clock size={12} strokeWidth={2.2} />
        {estimate !== null
          ? t("estimateShort", { n: estimate })
          : t("estimate")}
      </button>
      <Popover
        open={open}
        onClose={() => setOpen(false)}
        className="top-full mt-1.5 start-0 w-[160px] p-1.5"
      >
        {ESTIMATE_OPTIONS.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              onPick(m);
              setOpen(false);
            }}
            className={`flex w-full items-center rounded-lg px-2.5 py-1.5 text-[12.5px] transition-colors ${
              estimate === m ? "bg-accent/10 text-accent" : "text-ink hover:bg-card-hover"
            }`}
          >
            {t("estimateShort", { n: m })}
          </button>
        ))}
        {estimate !== null && (
          <button
            type="button"
            onClick={() => {
              onPick(null);
              setOpen(false);
            }}
            className="mt-1 w-full rounded-lg border-t border-hairline px-2.5 py-1.5 text-start text-[12px] text-ink-soft transition-colors hover:bg-card-hover"
          >
            {t("estimateClear")}
          </button>
        )}
      </Popover>
    </div>
  );
}

export function ListChip({
  listId,
  onPick,
}: {
  listId: string;
  onPick: (listId: string) => void;
}) {
  const t = useT();
  const lists = useAppStore((s) => s.lists);
  const [open, setOpen] = useState(false);
  const current = lists.find((l) => l.id === listId);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 rounded-full border border-hairline px-2.5 py-1 text-[11.5px] font-medium text-ink-soft transition-colors hover:border-hairline-strong hover:text-ink"
      >
        <FolderOpen size={12} strokeWidth={2.2} />
        <span dir="auto" className="bidi max-w-[150px] truncate">
          {current ? `${current.emoji} ${current.name}` : `📥 ${t("inboxList")}`}
        </span>
      </button>
      <Popover
        open={open}
        onClose={() => setOpen(false)}
        className="top-full mt-1.5 start-0 w-[200px] max-h-[240px] overflow-y-auto p-1.5"
      >
        <button
          type="button"
          onClick={() => {
            onPick("inbox");
            setOpen(false);
          }}
          className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-[12.5px] transition-colors ${
            listId === "inbox" ? "bg-accent/10 text-accent" : "text-ink hover:bg-card-hover"
          }`}
        >
          📥 {t("inboxList")}
        </button>
        {lists.map((l) => (
          <button
            key={l.id}
            type="button"
            onClick={() => {
              onPick(l.id);
              setOpen(false);
            }}
            className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-[12.5px] transition-colors ${
              listId === l.id ? "bg-accent/10 text-accent" : "text-ink hover:bg-card-hover"
            }`}
          >
            <span>{l.emoji}</span>
            <span dir="auto" className="bidi truncate text-start">{l.name}</span>
            <span className="h-[7px] w-[7px] rounded-full" style={{ background: l.color }} />
          </button>
        ))}
      </Popover>
    </div>
  );
}
