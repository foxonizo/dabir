import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import { act } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { DragDropContext, Droppable } from "@hello-pangea/dnd";
import App from "../src/App";
import { detectDirection } from "../src/lib/bidi";
import { renderInlineMd } from "../src/components/NoteBlocks";
import { TaskRow } from "../src/components/TaskRow";
import { __resetForTests, useAppStore } from "../src/store/useAppStore";
import { useSettings } from "../src/store/useSettingsStore";
import type { Task } from "../src/types";

beforeEach(() => {
  localStorage.clear();
  __resetForTests();
  useSettings.setState({ lang: "en", theme: "light", accent: "#007aff", soundOn: false });
});

afterEach(() => {
  cleanup();
  useSettings.setState({ lang: "en", theme: "light", accent: "#007aff", soundOn: false });
  document.documentElement.dir = "ltr";
  document.documentElement.lang = "en";
  document.documentElement.classList.remove("dark");
});

/** The exact mixed sentence from the spec. */
const MIXED = "Review کردن PR جدید برای پروژه Frontend";

const makeTask = (title: string): Task => ({
  id: "task-1",
  title,
  listId: "inbox",
  due: null,
  priority: 0,
  subtasks: [],
  notes: [],
  completedAt: null,
  estimateMinutes: null,
  createdAt: "2026-12-01T00:00:00.000Z",
  order: 0,
  xpAwarded: 0,
});

describe("direction detection (first strong character)", () => {
  it("classifies the spec's mixed sentence as LTR (it opens with Latin)", () => {
    expect(detectDirection(MIXED)).toBe("ltr");
  });

  it("classifies Persian-led sentences as RTL", () => {
    expect(detectDirection("جلسه با تیم محصول")).toBe("rtl");
    expect(detectDirection("کار جدید برای " + MIXED)).toBe("rtl");
  });

  it("treats numbers, punctuation and empty text as neutral", () => {
    expect(detectDirection("123")).toBe("neutral");
    expect(detectDirection("...")).toBe("neutral");
    expect(detectDirection("")).toBe("neutral");
  });

  it("detects direction of URLs inside Persian sentences independently", () => {
    // The URL itself is LTR, the sentence around it is RTL — each element
    // resolves its own direction via dir="auto" + unicode-bidi: plaintext.
    expect(detectDirection("https://example.com/post?id=1")).toBe("ltr");
    expect(detectDirection("بخوانید https://example.com را")).toBe("rtl");
  });
});

describe("rendered text plumbing", () => {
  it("renders task titles with dir=auto and bidi plaintext styling", () => {
    render(
      <DragDropContext onDragEnd={() => undefined}>
        <Droppable droppableId="test">
          {(provided) => (
            <div ref={provided.innerRef} {...provided.droppableProps}>
              <TaskRow task={makeTask(MIXED)} index={0} />
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>,
    );
    const title = screen.getByText(MIXED);
    expect(title).toHaveAttribute("dir", "auto");
    expect(title.className).toContain("bidi");
  });

  it("double-clicking a task row opens the detail drawer", () => {
    const { container } = render(
      <DragDropContext onDragEnd={() => undefined}>
        <Droppable droppableId="test">
          {(provided) => (
            <div ref={provided.innerRef} {...provided.droppableProps}>
              <TaskRow task={makeTask(MIXED)} index={0} />
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>,
    );
    const row = container.querySelector<HTMLElement>(
      '[role="button"][aria-label]',
    );
    expect(row).not.toBeNull();
    fireEvent.doubleClick(row!);
    expect(useAppStore.getState().selectedTaskId).toBe("task-1");
  });

  it("renders inline markdown: bold, italic, code", () => {
    const html = renderToStaticMarkup(
      <>{renderInlineMd("**bold** and *italic* and `code`")}</>,
    );
    expect(html).toContain("<strong>bold</strong>");
    expect(html).toContain("<em>italic</em>");
    expect(html).toContain(">code</code>");
    expect(html).toContain("and");
  });
});

describe("full UI direction toggle (RTL audit)", () => {
  it("flips the entire document to RTL when the language is Persian", () => {
    render(<App />);
    expect(document.documentElement.dir).toBe("ltr");

    act(() => {
      useSettings.getState().setLang("fa");
    });
    expect(document.documentElement.dir).toBe("rtl");
    expect(document.documentElement.lang).toBe("fa");

    act(() => {
      useSettings.getState().setLang("en");
    });
    expect(document.documentElement.dir).toBe("ltr");
    expect(document.documentElement.lang).toBe("en");
  });

  it("toggles the dark theme class on the document root", () => {
    render(<App />);
    act(() => {
      useSettings.getState().setTheme("dark");
    });
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    act(() => {
      useSettings.getState().setTheme("light");
    });
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });
});
