# دبیر — Dabir

A calm, bilingual (English / فارسی) task manager for Linux. Notion-style
task details, TickTick-style smart capture, an Apple-inspired interface —
built with **Tauri v2 + React + TypeScript + Tailwind CSS v4**.

![دبیر](src-tauri/icons/128x128.png)

## Features

- **Views** — Today (with gently highlighted overdue), Inbox, a rolling
  7-day Upcoming, a rewarding Completed log, the Work Log journal, and
  custom lists (emoji + color dot).
- **Smart capture** — one prominent bar; chips for **Date / Priority /
  List**; natural keywords (`today`, `tomorrow`, `امروز`, `فردا`) set the
  due date automatically. `Ctrl+Space` focuses it from anywhere.
- **Notion-style drawer** — a sleek slide-over with subtasks and
  block-based notes (`#` heading, `-` bullet, `[]` to-do, ` ``` ` code,
  `**bold**` `*italic**` `` `code` ``).
- **Drag & drop** — reorder tasks in any view; drop a task onto a sidebar
  list to move it.
- **Focus timer** — start/stop focus on any task, a quiet 25-minute
  Pomodoro pill in the corner (visible even with the task drawer open),
  and **time estimates** adjustable by hours and minutes.
- **Double-click any task** to open the full detail panel (notes,
  subtasks, estimate, priority, list, focus and delete).
- **Work log** — a day-by-day journal of completed tasks (with times and
  estimates) and finished focus sessions, recorded automatically.
- **Reports** — one click in the Work Log turns a day, week, month or
  year into a summary with tasks, sessions and focus/estimate totals;
  download it as Markdown or copy it.
- **Deletable everywhere** — every task (any view), focus-session entry,
  subtask, note block and custom list can be deleted.
- **Tray integration** — closing the window (×) keeps Dabir running in the
  system tray so the work log and running focus sessions keep recording.
  Click the tray icon to reopen; the tray menu offers Open, Quick add
  task and Quit. Launching the app again just reveals the running
  instance.
- **Rewards** — springy checkbox, micro-confetti, optional pop/chime,
  an Apple-Watch-style daily progress ring, streaks and quiet XP levels
  ("Level 4 · Focused").

## Persian & BiDi, done properly

- `Sahel` (Regular/SemiBold/Bold) is bundled locally in `public/fonts/` —
  Latin text renders in `Inter Variable`, Persian falls through to `Sahel`.
- Every user-generated string carries `dir="auto"` plus
  `unicode-bidi: plaintext; text-align: start;` (the `.bidi` class), so
  sentences like *"Review کردن PR جدید برای پروژه Frontend"* keep their
  exact visual order — URLs, digits and brackets included.
- The whole UI flips **LTR ⇄ RTL** from Settings, using CSS logical
  properties (`ms-*`, `pe-*`, `start-0`, `border-s`, …) everywhere, and
  the Persian calendar via `Intl` (`fa-IR`) for date labels.

## Build & run from source

```bash
# System deps (Ubuntu/Debian)
sudo apt install libwebkit2gtk-4.1-dev build-essential librsvg2-dev \
                 pkg-config rustc cargo

npm install
npm run dev      # vite dev server in a browser
npm run tauri dev  # the full native window
npm test         # vitest suite (dates, XP/streaks, CRUD, BiDi audit)
npm run tauri:build
```

## Install

After `npm run tauri:build`:

**`.deb` package**

```bash
sudo dpkg -i src-tauri/target/release/bundle/deb/دبیر_1.0.0_amd64.deb
```

Then launch **دبیر** from your app menu, or:

```bash
dabir
```

**Standalone binary** (no installation)

```bash
./src-tauri/target/release/dabir
```

## Landing page

`docs/index.html` — a minimal one-pager with real app screenshots
(regenerated anytime with `node scripts/screenshot.mjs`, which needs the
preview server running). To publish on GitHub: Settings → Pages →
Source **GitHub Actions**, then push to `main` (the included
`.github/workflows/pages.yml` deploys `docs/` automatically).
Remember to replace the `YOUR_USERNAME/dabir` links in `docs/index.html`.

## Storage

Tasks, lists, XP and streaks persist locally (zustand + localStorage in
the WebKit profile) — 100% offline, instant load.

## License

MIT
