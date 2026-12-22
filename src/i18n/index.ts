import { useMemo } from "react";
import type { Lang } from "../types";
import { dicts, type StrKey } from "./strings";
import { useSettings } from "../store/useSettingsStore";

export type TFunc = (
  key: StrKey,
  vars?: Record<string, string | number>,
) => string;

export function makeT(lang: Lang): TFunc {
  return (key, vars) => {
    let s = dicts[lang][key] ?? dicts.en[key] ?? key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        s = s.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
      }
    }
    return s;
  };
}

/** Translate with the current UI language. */
export function useT(): TFunc {
  const lang = useSettings((s) => s.lang);
  return useMemo(() => makeT(lang), [lang]);
}
