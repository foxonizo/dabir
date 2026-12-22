import {
  getCurrentWindow,
  type Window as TauriWindow,
} from "@tauri-apps/api/window";
import { Minus, Square, X } from "lucide-react";

const isTauri = () =>
  typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

async function win(): Promise<TauriWindow | null> {
  if (!isTauri()) return null;
  try {
    return getCurrentWindow();
  } catch {
    return null;
  }
}

/**
 * Minimal window controls for the borderless window — three quiet dots.
 * (No-ops when running in a plain browser during development.)
 */
export function WindowControls() {
  return (
    <div className="flex items-center gap-1" data-testid="window-controls">
      <button
        type="button"
        aria-label="Minimize"
        onClick={async () => (await win())?.minimize()}
        className="grid h-7 w-7 place-items-center rounded-lg text-ink-faint transition-colors hover:bg-card-hover hover:text-ink"
      >
        <Minus size={13} strokeWidth={2.2} />
      </button>
      <button
        type="button"
        aria-label="Maximize"
        onClick={async () => (await win())?.toggleMaximize()}
        className="grid h-7 w-7 place-items-center rounded-lg text-ink-faint transition-colors hover:bg-card-hover hover:text-ink"
      >
        <Square size={11} strokeWidth={2.2} />
      </button>
      <button
        type="button"
        aria-label="Close"
        onClick={async () => (await win())?.close()}
        className="grid h-7 w-7 place-items-center rounded-lg text-ink-faint transition-colors hover:bg-danger/10 hover:text-danger"
      >
        <X size={13} strokeWidth={2.2} />
      </button>
    </div>
  );
}
