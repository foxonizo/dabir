import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";
import type { Priority } from "../types";
import { useT } from "../i18n";
import { addDaysISO, todayISO } from "../lib/dates";
import { useAppStore } from "../store/useAppStore";
import { DueChip, PriorityChip, ListChip } from "./chips";

interface SmartCaptureProps {
  /** List new tasks fall into when no list chip is chosen. */
  defaultListId: string;
}

/**
 * The single, prominent "Add Task" bar — TickTick-style.
 * One line in, chips for Date / Priority / List, Enter to save.
 * Ctrl+Space (or Super+N) focuses it from anywhere in the app.
 */
export function SmartCapture({ defaultListId }: SmartCaptureProps) {
  const t = useT();
  const today = todayISO();

  const addTask = useAppStore((s) => s.addTask);
  const captureTick = useAppStore((s) => s.captureTick);

  const [title, setTitle] = useState("");
  const [due, setDue] = useState<string | null>(null);
  const [priority, setPriority] = useState<Priority>(0);
  const [listId, setListId] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (captureTick > 0) inputRef.current?.focus();
  }, [captureTick]);

  const submit = () => {
    const text = title.trim();
    if (!text) return;
    const { due: parsedDue, cleaned } = parseCaptureDate(text, today);
    addTask({
      title: cleaned,
      due: due ?? parsedDue,
      priority,
      listId: listId ?? defaultListId,
    });
    setTitle("");
    setDue(null);
    setPriority(0);
    setListId(null);
    inputRef.current?.focus();
  };

  return (
    <div className="rounded-2xl border border-hairline bg-card shadow-soft">
      <div className="flex items-center gap-2.5 px-3.5 py-2.5">
        <Plus size={17} strokeWidth={2.4} className="shrink-0 text-accent" />
        <input
          ref={inputRef}
          dir="auto"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") submit();
            if (e.key === "Escape") (e.target as HTMLInputElement).blur();
          }}
          placeholder={t("addTask")}
          aria-label={t("addTask")}
          className="bidi min-w-0 flex-1 bg-transparent text-[14px] font-medium text-ink placeholder:font-normal placeholder:text-ink-faint"
        />
      </div>

      <div className="flex flex-wrap items-center gap-1.5 border-t border-hairline px-3 py-2">
        <DueChip due={due} onPick={setDue} />
        <PriorityChip priority={priority} onPick={setPriority} />
        <ListChip listId={listId ?? defaultListId} onPick={setListId} />

        <AnimatePresence>
          {title.trim() && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={submit}
              className="ms-auto rounded-full bg-accent px-3.5 py-1 text-[12px] font-semibold text-white transition-opacity hover:opacity-85"
            >
              {t("add")}
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/**
 * Smart date parsing — English & Persian keywords in the capture line
 * ("review PR tomorrow" / "جلسه فردا") set the due date automatically.
 * Exported for unit tests.
 */
export function parseCaptureDate(text: string, today: string): { due: string | null; cleaned: string } {
  const words: Array<{ re: RegExp; offset: number }> = [
    { re: /(?:^|\s)(?:today|امروز)(?=\s|$)/i, offset: 0 },
    { re: /(?:^|\s)(?:tomorrow|فردا)(?=\s|$)/i, offset: 1 },
  ];
  for (const { re, offset } of words) {
    if (re.test(text)) {
      return {
        due: addDaysISO(today, offset),
        cleaned: text.replace(re, " ").replace(/\s+/g, " ").trim(),
      };
    }
  }
  return { due: null, cleaned: text.trim() };
}
