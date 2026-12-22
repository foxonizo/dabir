import { describe, expect, it } from "vitest";
import { formatEstimate, splitEstimate } from "../src/lib/estimate";

describe("formatEstimate", () => {
  it("formats hours and minutes in English", () => {
    expect(formatEstimate(0, "en")).toBe("0m");
    expect(formatEstimate(45, "en")).toBe("45m");
    expect(formatEstimate(60, "en")).toBe("1h");
    expect(formatEstimate(90, "en")).toBe("1h 30m");
    expect(formatEstimate(125, "en")).toBe("2h 5m");
  });

  it("formats hours and minutes in Persian", () => {
    expect(formatEstimate(0, "fa")).toBe("۰ دقیقه");
    expect(formatEstimate(45, "fa")).toBe("۴۵ دقیقه");
    expect(formatEstimate(90, "fa")).toBe("۱ ساعت و ۳۰ دقیقه");
    expect(formatEstimate(120, "fa")).toBe("۲ ساعت");
  });
});

describe("splitEstimate", () => {
  it("splits a minute total into editable hours and minutes", () => {
    expect(splitEstimate(null)).toEqual({ hours: 0, minutes: 0 });
    expect(splitEstimate(0)).toEqual({ hours: 0, minutes: 0 });
    expect(splitEstimate(90)).toEqual({ hours: 1, minutes: 30 });
    expect(splitEstimate(125)).toEqual({ hours: 2, minutes: 5 });
  });
});
