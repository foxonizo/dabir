import { describe, expect, it } from "vitest";
import {
  addDaysISO,
  formatDue,
  isOverdue,
  isToday,
  isWithinNextDays,
  parseNaturalDate,
  toISODate,
} from "../src/lib/dates";

describe("toISODate", () => {
  it("formats local dates zero-padded", () => {
    expect(toISODate(new Date(2026, 0, 5))).toBe("2026-01-05");
    expect(toISODate(new Date(2026, 11, 31))).toBe("2026-12-31");
  });
});

describe("addDaysISO", () => {
  it("crosses month and year boundaries", () => {
    expect(addDaysISO("2026-01-30", 2)).toBe("2026-02-01");
    expect(addDaysISO("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDaysISO("2026-03-01", -1)).toBe("2026-02-28");
  });
});

describe("date filters", () => {
  it("marks only past dates overdue", () => {
    expect(isOverdue("2026-12-20", "2026-12-22")).toBe(true);
    expect(isOverdue("2026-12-22", "2026-12-22")).toBe(false);
    expect(isOverdue("2026-12-23", "2026-12-22")).toBe(false);
    expect(isOverdue(null, "2026-12-22")).toBe(false);
  });

  it("detects today", () => {
    expect(isToday("2026-12-22", "2026-12-22")).toBe(true);
    expect(isToday("2026-12-23", "2026-12-22")).toBe(false);
    expect(isToday(null, "2026-12-22")).toBe(false);
  });

  it("windows the next 7 days inclusive", () => {
    expect(isWithinNextDays("2026-12-22", "2026-12-22", 7)).toBe(true);
    expect(isWithinNextDays("2026-12-28", "2026-12-22", 7)).toBe(true);
    expect(isWithinNextDays("2026-12-29", "2026-12-22", 7)).toBe(false);
    expect(isWithinNextDays(null, "2026-12-22", 7)).toBe(false);
  });
});

describe("parseNaturalDate (smart capture)", () => {
  it("parses English keywords and cleans the title", () => {
    expect(parseNaturalDate("buy milk today", "2026-12-22")).toEqual({
      due: "2026-12-22",
      cleaned: "buy milk",
    });
    expect(parseNaturalDate("review PR tomorrow", "2026-12-22")).toEqual({
      due: "2026-12-23",
      cleaned: "review PR",
    });
  });

  it("parses Persian keywords", () => {
    expect(parseNaturalDate("جلسه فردا", "2026-12-22")).toEqual({
      due: "2026-12-23",
      cleaned: "جلسه",
    });
    expect(parseNaturalDate("خرید نان امروز", "2026-12-22")).toEqual({
      due: "2026-12-22",
      cleaned: "خرید نان",
    });
  });

  it("leaves URLs and unrelated words untouched", () => {
    const text = "read https://example.com/post?id=1 now";
    const r = parseNaturalDate(text, "2026-12-22");
    expect(r.due).toBeNull();
    expect(r.cleaned).toBe(text);
  });

  it("does not match keywords embedded inside other words", () => {
    const r = parseNaturalDate("todays agenda", "2026-12-22");
    expect(r.due).toBeNull();
    expect(r.cleaned).toBe("todays agenda");
  });
});

describe("formatDue", () => {
  it("labels today/tomorrow/yesterday in English and Persian", () => {
    expect(formatDue("2026-12-22", "en", "2026-12-22")).toBe("Today");
    expect(formatDue("2026-12-23", "en", "2026-12-22")).toBe("Tomorrow");
    expect(formatDue("2026-12-21", "en", "2026-12-22")).toBe("Yesterday");
    expect(formatDue("2026-12-22", "fa", "2026-12-22")).toBe("امروز");
    expect(formatDue("2026-12-23", "fa", "2026-12-22")).toBe("فردا");
    expect(formatDue("2026-12-21", "fa", "2026-12-22")).toBe("دیروز");
  });
});
