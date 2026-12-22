# Kaar — کار

A calm, bilingual (English / فارسی) task manager for Linux. The block-based
simplicity of Notion, the snappy capture of TickTick, and an Apple-inspired,
airy interface. Built with **Tauri v2 + React 19 + TypeScript + Tailwind v4**.

![Kaar](src-tauri/icons/app-icon.svg)

## Features

- **Minimal sidebar views** — Today (overdue gently highlighted), Inbox,
  Upcoming (rolling 7 days), Completed log, and custom lists with an emoji,
  a color dot and drag-and-drop targets.
- **Smart capture bar** — one prominent input, chips for Date / Priority /
  List, natural-language dates (`buy milk tomorrow` / `جلسه فردا`),
  `Ctrl+Space` to focus from anywhere.
- **Notion-style task drawer** — a sleek slide-over with subtasks and
  block-based notes: `#` heading, `-` bullet, `[]` to-do, ` ``` ` code, plus
  `**bold**`, `*italic*`, `` `code` `` inline.
- **Rewards without clutter** — springy checkbox, micro-confetti, a soft
  optional pop sound, an Apple-Watch-style progress ring, daily streaks and
  quiet XP/levels (450 XP → *Level 4 • Focused*).
- **Minimalist focus timer** — a 25-minute Pomodoro pill in the bottom corner.

## Persian & BiDi, done properly

- **Sahel** (Regular / SemiBold / Bold, `.woff2`) is bundled in
  `public/fonts/` — fully offline. Latin glyphs render in **Inter Variable**;
  Persian glyphs fall through to Sahel automatically.
- Every user-generated string carries `dir="auto"` plus
  `unicode-bidi: plaintext; text-align: start;`, so mixed sentences like
  *“Review کردن PR جدید برای پروژه Frontend”* — URLs, brackets, numbers
  included — keep their exact visual order.
- The whole UI flips LTR ⇄ RTL from Settings. All layout uses CSS logical
  properties (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`,
  `border-s`, `text-start`), so the sidebar, drawer, checkboxes and icons
  mirror flawlessly.

## Keyboard

| Keys | Action |
| --- | --- |
| `Ctrl+Space` / `Super+N` | Quick add task |
| `Enter` | Save task / new note block |
| `Esc` | Close drawer & popovers |
| `Space` | Complete focused task |

## Development

```bash
npm install
npm run dev        # vite dev server at http://localhost:1420
npm run tauri dev  # full desktop app in dev mode
npm test           # vitest — CRUD, dates, XP/streak, BiDi/RTL audit
npm run build      # typecheck + production frontend build
```

Rust system prerequisites (Ubuntu/Debian):
`libwebkit2gtk-4.1-dev build-essential librsvg2-dev pkg-config`.

## Build & install

```bash
npm run tauri build
```

Outputs:

- **.deb installer** — `src-tauri/target/release/bundle/deb/kaar_1.0.0_amd64.deb`
- **Standalone binary** — `src-tauri/target/release/kaar`

Install the `.deb`:

```bash
sudo dpkg -i src-tauri/target/release/bundle/deb/kaar_1.0.0_amd64.deb
```

Or run the raw binary directly:

```bash
./src-tauri/target/release/kaar
```

Storage is local-first: tasks, lists, XP and streaks persist in the
webview's localStorage (JSON), so the app is 100 % offline with instant
load times.

## Project layout

```
kaar/
├── public/fonts/          Sahel .woff2 (bundled, offline)
├── src/
│   ├── styles/globals.css  Tailwind v4 tokens, Sahel @font-face, BiDi rules
│   ├── i18n/               EN + FA dictionaries (type-checked parity)
│   ├── lib/                dates, rewards (XP/streak/levels), sound, bidi
│   ├── store/              zustand + localStorage persistence
│   ├── components/         Sidebar, SmartCapture, TaskDrawer, NoteBlocks,
│   │                       Checkbox+Confetti, FocusPill, popovers…
│   └── views/              Today, Inbox, Upcoming, Completed, ListView
├── tests/                 vitest: CRUD, dates, XP/streak, BiDi/RTL audit
└── src-tauri/              Rust backend, tauri.conf.json, icons, .deb bundle
```
