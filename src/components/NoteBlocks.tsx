import { useEffect, useRef, useState, type ReactNode } from "react";
import type { NoteBlock } from "../types";
import { useT } from "../i18n";
import { uid } from "../lib/id";
import { useAppStore } from "../store/useAppStore";
import { Checkbox } from "./Checkbox";

/** Inline markdown-lite: **bold** · *italic* · `code`. */
const INLINE_RE = /(\*\*[^*\n]+\*\*|\*[^*\n]+\*|`[^`\n]+`)/g;

export function renderInlineMd(text: string): ReactNode[] {
  const parts = text.split(INLINE_RE).filter((p) => p !== "");
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4)
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2)
      return <em key={i}>{part.slice(1, -1)}</em>;
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2)
      return (
        <code
          key={i}
          className="rounded-md bg-card-hover px-1 py-0.5 font-mono text-[0.85em]"
        >
          {part.slice(1, -1)}
        </code>
      );
    return <span key={i}>{part}</span>;
  });
}

/* Block-type syntax recognized while typing. */
const SYNTAX: Array<{ re: RegExp; type: NoteBlock["type"] }> = [
  { re: /^#\s+/, type: "heading" },
  { re: /^[-•]\s+/, type: "bullet" },
  { re: /^\[\s?\]\s+/, type: "check" },
  { re: /^```/, type: "code" },
];

function applySyntax(text: string): { type: NoteBlock["type"]; text: string } | null {
  for (const { re, type } of SYNTAX) {
    if (re.test(text)) {
      return { type, text: text.replace(re, "") };
    }
  }
  return null;
}

interface NoteBlocksProps {
  taskId: string;
  notes: NoteBlock[];
}

/**
 * Notion-style note blocks. Click a block to edit it; Enter spawns the
 * next block; syntax prefixes (#, -, [], ```) switch the block type.
 * Inline **bold**, *italic* and `code` render when not editing.
 */
export function NoteBlocks({ taskId, notes }: NoteBlocksProps) {
  const t = useT();
  const updateNotes = useAppStore((s) => s.updateNotes);

  /** id of the block currently being edited, and a pending focus request. */
  const [editingId, setEditingId] = useState<string | null>(null);
  const [focusRequest, setFocusRequest] = useState<string | null>(null);
  const textareaRefs = useRef<Map<string, HTMLTextAreaElement>>(new Map());

  useEffect(() => {
    if (focusRequest) {
      textareaRefs.current.get(focusRequest)?.focus();
      setFocusRequest(null);
    }
  }, [focusRequest, notes]);

  const autosize = (el: HTMLTextAreaElement | null) => {
    if (!el) return;
    el.style.height = "0px";
    el.style.height = `${el.scrollHeight}px`;
  };

  const commit = (next: NoteBlock[]) => updateNotes(taskId, next);

  const setBlock = (id: string, patch: Partial<NoteBlock>) =>
    commit(notes.map((b) => (b.id === id ? { ...b, ...patch } : b)));

  const insertAfter = (id: string) => {
    const idx = notes.findIndex((b) => b.id === id);
    const fresh: NoteBlock = { id: uid(), type: "text", text: "" };
    const next = [...notes];
    next.splice(idx + 1, 0, fresh);
    commit(next);
    setEditingId(fresh.id);
    setFocusRequest(fresh.id);
  };

  const removeBlock = (id: string) => {
    const idx = notes.findIndex((b) => b.id === id);
    const next = notes.filter((b) => b.id !== id);
    commit(next);
    const prev = next[Math.max(0, idx - 1)];
    if (prev) {
      setEditingId(prev.id);
      setFocusRequest(prev.id);
    }
  };

  const addBlock = () => {
    const fresh: NoteBlock = { id: uid(), type: "text", text: "" };
    commit([...notes, fresh]);
    setEditingId(fresh.id);
    setFocusRequest(fresh.id);
  };

  return (
    <div className="space-y-0.5">
      {notes.map((block) => {
        const editing = editingId === block.id;
        const isCheck = block.type === "check";

        return (
          <div key={block.id} className="group flex items-start gap-2 rounded-lg px-1 py-[3px]">
            {isCheck ? (
              <div className="pt-1">
                <Checkbox
                  size="sm"
                  checked={!!block.checked}
                  onToggle={() => setBlock(block.id, { checked: !block.checked })}
                  label={block.text}
                />
              </div>
            ) : block.type === "bullet" ? (
              <span className="bidi pt-[7px] text-[13px] text-ink-faint select-none">•</span>
            ) : (
              <span className="w-0 shrink-0" />
            )}

            {editing ? (
              <textarea
                ref={(el) => {
                  if (el) {
                    textareaRefs.current.set(block.id, el);
                    autosize(el);
                  } else {
                    textareaRefs.current.delete(block.id);
                  }
                }}
                dir="auto"
                rows={1}
                value={block.text}
                placeholder={t("notePlaceholder")}
                onChange={(e) => {
                  const value = e.target.value;
                  autosize(e.target);
                  const syn = block.type === "text" ? applySyntax(value) : null;
                  if (syn) commit(
                    notes.map((b) =>
                      b.id === block.id ? { ...b, type: syn.type, text: syn.text } : b,
                    ),
                  );
                  else setBlock(block.id, { text: value });
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    insertAfter(block.id);
                  }
                  if (e.key === "Backspace" && block.text === "") {
                    e.preventDefault();
                    removeBlock(block.id);
                  }
                }}
                onBlur={() => setEditingId((cur) => (cur === block.id ? null : cur))}
                className={`bidi w-full resize-none bg-transparent leading-relaxed outline-none ${
                  block.type === "heading"
                    ? "text-[15.5px] font-bold"
                    : block.type === "code"
                      ? "rounded-lg bg-card-hover p-2 font-mono text-[12.5px]"
                      : "text-[13px]"
                } ${block.checked ? "text-ink-faint line-through" : "text-ink"}`}
              />
            ) : (
              <button
                type="button"
                dir="auto"
                onClick={() => {
                  setEditingId(block.id);
                  setFocusRequest(block.id);
                }}
                className={`bidi w-full min-h-[24px] text-start leading-relaxed ${
                  block.type === "heading"
                    ? "text-[15.5px] font-bold"
                    : block.type === "code"
                      ? "rounded-lg bg-card-hover p-2 text-start font-mono text-[12.5px]"
                      : "text-[13px]"
                } ${block.checked ? "text-ink-faint line-through" : "text-ink"} ${
                  block.text ? "" : "text-ink-faint"
                }`}
              >
                {block.type === "code" || !block.text
                  ? block.text || (editing ? "" : "…")
                  : renderInlineMd(block.text)}
              </button>
            )}
          </div>
        );
      })}

      <button
        type="button"
        onClick={addBlock}
        className="ms-1 mt-1 rounded-lg px-1.5 py-1 text-[12px] text-ink-faint transition-colors hover:bg-card-hover hover:text-ink"
      >
        + {t("notes")}
      </button>
      {notes.length === 0 && (
        <p className="ms-1 mt-1 text-[11px] leading-relaxed text-ink-faint">{t("blocksHint")}</p>
      )}
    </div>
  );
}
