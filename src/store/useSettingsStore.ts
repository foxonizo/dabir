import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Lang, Theme } from "../types";

export const ACCENTS = [
  "#007aff", // Apple blue
  "#af52de", // purple
  "#ff2d55", // pink
  "#ff9500", // orange
  "#34c759", // green
  "#5e5ce6", // indigo
] as const;

interface SettingsState {
  lang: Lang;
  theme: Theme;
  accent: string;
  soundOn: boolean;
  setLang: (lang: Lang) => void;
  setTheme: (theme: Theme) => void;
  setAccent: (accent: string) => void;
  setSoundOn: (on: boolean) => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      lang: "en",
      theme: "light",
      accent: "#007aff",
      soundOn: true,
      setLang: (lang) => set({ lang }),
      setTheme: (theme) => set({ theme }),
      setAccent: (accent) => set({ accent }),
      setSoundOn: (soundOn) => set({ soundOn }),
    }),
    { name: "kaar-settings-v1" },
  ),
);
