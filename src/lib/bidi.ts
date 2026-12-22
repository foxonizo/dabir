/**
 * Direction detection by first *strong* (bidirectional) character.
 *
 * The DOM already does this for us via `dir="auto"`, but having the same
 * logic as a pure function lets us unit-test the BiDi behavior (e.g. the
 * mixed sentence "Review کردن PR جدید برای پروژه Frontend" starts with a
 * strong LTR char → paragraph direction is LTR, and the Persian segment is
 * re-ordered correctly inside it by the Unicode BiDi algorithm).
 */

const RTL_RE =
  /[\u0590-\u05FF\u0600-\u06FF\u0700-\u074F\u0750-\u077F\u08A0-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;
const LTR_RE = /[A-Za-z\u00C0-\u024F\u0370-\u04FF]/;

export type Direction = "ltr" | "rtl" | "neutral";

/** Digits (including Persian/Arabic-Indic) are weak, never strong-direction. */
const DIGIT_RE = /[\p{Nd}]/u;

export function detectDirection(text: string): Direction {
  for (const ch of Array.from(text)) {
    if (DIGIT_RE.test(ch)) continue;
    if (RTL_RE.test(ch)) return "rtl";
    if (LTR_RE.test(ch)) return "ltr";
  }
  return "neutral";
}
