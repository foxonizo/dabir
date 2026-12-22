import { Moon, Sun } from "lucide-react";
import { useT } from "../i18n";
import { ACCENTS, useSettings } from "../store/useSettingsStore";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 px-2 py-1.5">
      <span className="text-[12px] font-medium text-ink-soft">{label}</span>
      {children}
    </div>
  );
}

function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: Array<{ value: T; label: string; icon?: React.ReactNode }>;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex rounded-lg bg-canvas p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`flex items-center gap-1 rounded-[7px] px-2.5 py-1 text-[11.5px] font-medium transition-colors ${
            value === o.value
              ? "bg-card text-ink shadow-soft"
              : "text-ink-faint hover:text-ink-soft"
          }`}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Settings popover — theme, language, accent and the completion sound. */
export function SettingsPopover() {
  const t = useT();
  const { lang, theme, accent, soundOn, setLang, setTheme, setAccent, setSoundOn } =
    useSettings();

  return (
    <div className="p-2">
      <Row label={t("appearance")}>
        <Segmented
          value={theme}
          onChange={setTheme}
          options={[
            { value: "light", label: t("themeLight"), icon: <Sun size={11} /> },
            { value: "dark", label: t("themeDark"), icon: <Moon size={11} /> },
          ]}
        />
      </Row>

      <Row label={t("language")}>
        <Segmented
          value={lang}
          onChange={setLang}
          options={[
            { value: "en", label: t("english") },
            { value: "fa", label: t("persian") },
          ]}
        />
      </Row>

      <Row label={t("accentColor")}>
        <div className="flex gap-1.5">
          {ACCENTS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={c}
              onClick={() => setAccent(c)}
              className={`h-[15px] w-[15px] rounded-full transition-transform ${
                accent === c ? "scale-115 ring-2 ring-offset-1 ring-offset-card" : "hover:scale-110"
              }`}
              style={{ background: c, boxShadow: accent === c ? `0 0 0 1.5px ${c}` : undefined }}
            />
          ))}
        </div>
      </Row>

      <Row label={t("completionSound")}>
        <button
          type="button"
          role="switch"
          aria-checked={soundOn}
          onClick={() => setSoundOn(!soundOn)}
          className={`relative h-[22px] w-[38px] rounded-full transition-colors ${
            soundOn ? "bg-accent" : "bg-hairline-strong"
          }`}
        >
          <span
            className={`absolute top-[2px] h-[18px] w-[18px] rounded-full bg-white shadow transition-all ${
              soundOn ? "start-[18px]" : "start-[2px]"
            }`}
          />
        </button>
      </Row>

      <div className="mt-2 border-t border-hairline px-2 pt-2 pb-1">
        <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-ink-faint">
          {t("shortcuts")}
        </div>
        {[
          ["Ctrl + Space", t("shortcutQuickAdd")],
          ["Esc", t("shortcutEsc")],
          ["Space", t("shortcutSpace")],
        ].map(([keys, desc]) => (
          <div key={keys} className="flex items-center justify-between py-[3px]">
            <span className="text-[11px] text-ink-faint">{desc}</span>
            <kbd className="rounded-md border border-hairline bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-ink-soft">
              {keys}
            </kbd>
          </div>
        ))}
      </div>
    </div>
  );
}
