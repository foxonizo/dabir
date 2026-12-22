/** Priority: 0 none · 1 low · 2 medium · 3 high */
export type Priority = 0 | 1 | 2 | 3;

export type BlockType = "text" | "heading" | "bullet" | "check" | "code";

/** A Notion-style note block inside a task. */
export interface NoteBlock {
  id: string;
  type: BlockType;
  text: string;
  /** Only meaningful for `check` blocks. */
  checked?: boolean;
}

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

/** A finished Pomodoro session — the heart of the work log. */
export interface FocusSession {
  id: string;
  taskId: string;
  taskTitle: string;
  /** ISO date "YYYY-MM-DD" of the session's day. */
  date: string;
  minutes: number;
}

export interface Task {
  id: string;
  title: string;
  /** "inbox" or a custom list id. */
  listId: string;
  /** ISO date "YYYY-MM-DD" or null. */
  due: string | null;
  priority: Priority;
  subtasks: Subtask[];
  notes: NoteBlock[];
  /** ISO datetime of completion, null while open. */
  completedAt: string | null;
  /** Planned minutes for this task (estimate), or null when unset. */
  estimateMinutes: number | null;
  createdAt: string;
  /** Manual sort order inside its list / view group. */
  order: number;
  /** XP actually awarded on completion (refunded on un-complete). */
  xpAwarded: number;
}

export interface List {
  id: string;
  name: string;
  emoji: string;
  /** Hex color for the dot. */
  color: string;
  order: number;
}

export type ViewId =
  | "today"
  | "inbox"
  | "upcoming"
  | "completed"
  | "log"
  | `list:${string}`;

export type Lang = "en" | "fa";
export type Theme = "light" | "dark";
