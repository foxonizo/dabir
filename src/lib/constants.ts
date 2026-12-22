import type { Priority } from "../types";

/** Subtle priority dots (TickTick-style): none · low · medium · high. */
export const PRIORITY_COLORS: Record<Priority, string | null> = {
  0: null,
  1: "#8e8e93",
  2: "#ff9500",
  3: "#ff3b30",
};

export const PRIORITY_BORDERS: Record<Priority, string | null> = {
  0: null,
  1: "#c7c7cc",
  2: "#ffb340",
  3: "#ff6961",
};

/** Emoji palette for custom lists. */
export const LIST_EMOJIS = [
  "📌", "🏠", "💼", "🎯", "📚", "🛒", "✈️", "💡", "🎨", "🌱",
  "🏃", "🍳", "🎮", "❤️", "🎧", "💻", "🔧", "🌟", "📝", "🧘",
];

/** Soft preset colors for custom lists. */
export const LIST_COLORS = [
  "#007aff", "#af52de", "#ff2d55", "#ff9500", "#34c759", "#5e5ce6",
  "#00c7be", "#ff6482",
];
