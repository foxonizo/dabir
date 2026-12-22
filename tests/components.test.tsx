import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SmartCapture } from "../src/components/SmartCapture";
import { __resetForTests, useAppStore } from "../src/store/useAppStore";

beforeEach(() => {
  __resetForTests();
  localStorage.clear();
});

describe("SmartCapture", () => {
  it("adds a task on Enter with parsed natural date and resets the input", async () => {
    const user = userEvent.setup();
    render(<SmartCapture defaultListId="inbox" />);
    const input = screen.getByRole("textbox", { name: /add a task/i });
    await user.type(input, "Call mom tomorrow{Enter}");

    const tasks = useAppStore.getState().tasks;
    expect(tasks).toHaveLength(1);
    expect(tasks[0].title).toBe("Call mom");
    expect(tasks[0].due).not.toBeNull();
    expect(tasks[0].listId).toBe("inbox");
    expect(input).toHaveValue("");
  });

  it("ignores whitespace-only input", async () => {
    const user = userEvent.setup();
    render(<SmartCapture defaultListId="inbox" />);
    await user.type(screen.getByRole("textbox"), "   {Enter}");
    expect(useAppStore.getState().tasks).toHaveLength(0);
  });

  it("adds a Persian task with the Persian 'tomorrow' keyword", async () => {
    const user = userEvent.setup();
    render(<SmartCapture defaultListId="inbox" />);
    const input = screen.getByRole("textbox");
    await user.type(input, "فردا جلسه{Enter}");
    const t = useAppStore.getState().tasks[0];
    expect(t.title).toBe("جلسه");
    expect(t.due).not.toBeNull();
  });

  it("lets Escape blur the input", () => {
    render(<SmartCapture defaultListId="inbox" />);
    const input = screen.getByRole("textbox");
    input.focus();
    fireEvent.keyDown(input, { key: "Escape" });
    expect(document.activeElement).not.toBe(input);
  });
});
