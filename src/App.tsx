import { useEffect, useState } from "react";
import { DragDropContext, type DropResult } from "@hello-pangea/dnd";
import { AnimatePresence } from "framer-motion";
import { listen } from "@tauri-apps/api/event";
import type { ViewId } from "./types";
import { useT } from "./i18n";
import { todayISO } from "./lib/dates";
import {
  selectDroppableTasks,
  selectListById,
  selectTaskById,
  useAppStore,
} from "./store/useAppStore";
import { useSettings } from "./store/useSettingsStore";
import { Sidebar } from "./components/Sidebar";
import { SmartCapture } from "./components/SmartCapture";
import { TaskDrawer } from "./components/TaskDrawer";
import { FocusPill } from "./components/FocusPill";
import { WindowControls } from "./components/WindowControls";
import { ViewContent } from "./views";

export default function App() {
  const t = useT();
  const lang = useSettings((s) => s.lang);
  const theme = useSettings((s) => s.theme);
  const accent = useSettings((s) => s.accent);

  const [view, setView] = useState<ViewId>("today");

  const tasks = useAppStore((s) => s.tasks);
  const lists = useAppStore((s) => s.lists);
  const selectedTaskId = useAppStore((s) => s.selectedTaskId);
  const selectTask = useAppStore((s) => s.selectTask);
  const triggerCapture = useAppStore((s) => s.triggerCapture);
  const reorderTasks = useAppStore((s) => s.reorderTasks);
  const moveTask = useAppStore((s) => s.moveTask);

  const selectedTask = selectTaskById({ tasks }, selectedTaskId);

  /* Theme, direction and accent follow the settings — the entire UI,
   * sidebar, drawer and icons included, mirrors via CSS logical properties. */
  useEffect(() => {
    document.documentElement.dir = lang === "fa" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    document.documentElement.style.setProperty("--accent", accent);
  }, [accent]);

  /* Tray menu → "Quick add task": focus the capture bar (desktop only). */
  useEffect(() => {
    if (typeof window === "undefined" || !("__TAURI_INTERNALS__" in window)) {
      return;
    }
    const p = listen("tray://quick-add", () => {
      useAppStore.getState().triggerCapture();
    });
    return () => {
      void p.then((unlisten) => unlisten());
    };
  }, []);

  /* Zero-friction keyboard shortcuts. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.code === "Space" || e.key.toLowerCase() === "n")) {
        e.preventDefault();
        triggerCapture();
      } else if (e.key === "Escape" && selectedTaskId) {
        selectTask(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [triggerCapture, selectTask, selectedTaskId]);

  /* Drag-and-drop: reorder within a view group, or drop onto a sidebar list. */
  const onDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;

    if (destination.droppableId.startsWith("move-list:")) {
      const listId = destination.droppableId.slice("move-list:".length);
      if (listId !== source.droppableId) moveTask(draggableId, listId);
      return;
    }

    if (destination.droppableId !== source.droppableId) return;
    if (destination.index === source.index) return;

    const state = useAppStore.getState();
    const ids = selectDroppableTasks(
      { tasks: state.tasks },
      source.droppableId,
      todayISO(),
    ).map((task) => task.id);
    const moved = ids.splice(source.index, 1)[0];
    ids.splice(destination.index, 0, moved);
    reorderTasks(ids);
  };

  /* Header title + count for the current view. */
  const viewTitle = (() => {
    if (view.startsWith("list:")) {
      const list = selectListById({ lists }, view.slice("list:".length));
      return list ? `${list.emoji} ${list.name}` : t("lists");
    }
    if (view === "today") return t("today");
    if (view === "inbox") return t("inbox");
    if (view === "upcoming") return t("upcoming");
    if (view === "completed") return t("completed");
    if (view === "log") return t("log");
    return t("lists");
  })();

  const captureDefaultListId = view.startsWith("list:") ? view.slice("list:".length) : "inbox";

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex h-screen overflow-hidden">
        <Sidebar active={view} onNavigate={setView} />

        <main className="flex min-w-0 flex-1 flex-col">
          <header
            data-tauri-drag-region
            className="flex h-12 shrink-0 items-center gap-2 border-b border-hairline px-5"
          >
            <h1
              dir="auto"
              className="bidi truncate text-[15px] font-bold tracking-tight text-ink"
            >
              {viewTitle}
            </h1>
            <div data-tauri-drag-region className="flex-1" />
            <WindowControls />
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-24 pt-4">
            <SmartCapture defaultListId={captureDefaultListId} />
            <div key={view} className="mt-2">
              <ViewContent view={view} />
            </div>
          </div>
        </main>
      </div>

      <AnimatePresence>
        {selectedTask && <TaskDrawer task={selectedTask} />}
      </AnimatePresence>
      <FocusPill />
    </DragDropContext>
  );
}
