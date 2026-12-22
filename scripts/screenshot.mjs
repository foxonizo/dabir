/**
 * Landing-page screenshots — drives headless Chrome against the built app
 * (npm run preview) with seeded demo data and saves 2x-resolution PNGs
 * into docs/img/. Run: node scripts/screenshot.mjs
 */
import CDP from "chrome-remote-interface";
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";

const DEBUG_PORT = 9333;
const APP_URL = "http://localhost:4173/";
const OUT_DIR = "docs/img";

const iso = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
const now = new Date();
const TODAY = iso(now);
const YESTERDAY = iso(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
const TOMORROW = iso(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ----------------------------- demo data ---------------------------------- */

const baseTask = (over) => ({
  subtasks: [],
  notes: [],
  completedAt: null,
  estimateMinutes: null,
  createdAt: `${TODAY}T08:00:00.000Z`,
  xpAwarded: 0,
  ...over,
});

const demoState = {
  tasks: [
    baseTask({
      id: "t1",
      title: "Review کردن PR جدید برای پروژه Frontend",
      listId: "l1",
      due: TODAY,
      priority: 3,
      estimateMinutes: 45,
      order: 0,
    }),
    baseTask({
      id: "t2",
      title: "Prepare sprint demo slides",
      listId: "l1",
      due: TODAY,
      priority: 2,
      estimateMinutes: 60,
      order: 1,
      subtasks: [
        { id: "st1", title: "Outline", done: true },
        { id: "st2", title: "Record walkthrough", done: false },
      ],
    }),
    baseTask({
      id: "t3",
      title: "Submit insurance form",
      listId: "inbox",
      due: YESTERDAY,
      priority: 2,
      estimateMinutes: 15,
      order: 2,
    }),
    baseTask({
      id: "t4",
      title: "Buy coffee beans",
      listId: "inbox",
      due: null,
      priority: 1,
      order: 3,
    }),
    baseTask({
      id: "t5",
      title: "برنامه‌ریزی جلسه‌ی بازبینی محصول",
      listId: "l2",
      due: TOMORROW,
      priority: 1,
      estimateMinutes: 30,
      order: 4,
    }),
    baseTask({
      id: "t6",
      title: "Fix login redirect bug",
      listId: "l1",
      due: TODAY,
      priority: 3,
      estimateMinutes: 60,
      order: 5,
      completedAt: `${TODAY}T10:12:00.000Z`,
      xpAwarded: 20,
    }),
    baseTask({
      id: "t7",
      title: "Deploy v1.2 to production",
      listId: "l1",
      due: YESTERDAY,
      priority: 2,
      estimateMinutes: 30,
      order: 6,
      completedAt: `${YESTERDAY}T18:40:00.000Z`,
      xpAwarded: 20,
    }),
  ],
  lists: [
    { id: "l1", name: "Work", emoji: "💼", color: "#007aff", order: 0 },
    { id: "l2", name: "Personal", emoji: "🏠", color: "#34c759", order: 1 },
  ],
  xp: 135,
  completedByDay: { [TODAY]: 1, [YESTERDAY]: 1 },
  focusSessions: [
    {
      id: "s1",
      taskId: "t6",
      taskTitle: "Fix login redirect bug",
      date: TODAY,
      minutes: 25,
    },
    {
      id: "s2",
      taskId: "t7",
      taskTitle: "Deploy v1.2 to production",
      date: YESTERDAY,
      minutes: 25,
    },
  ],
};

const seedScript = (state, settings) => `
  localStorage.clear();
  localStorage.setItem("kaar-app-v1", ${JSON.stringify(
    JSON.stringify({ state, version: 0 }),
  )});
  localStorage.setItem("kaar-settings-v1", ${JSON.stringify(
    JSON.stringify({ state: settings, version: 0 }),
  )});
  "seeded";
`;

/* --------------------------- chrome bootstrap ------------------------------ */

mkdirSync(OUT_DIR, { recursive: true });

const chrome = spawn(
  "google-chrome",
  [
    "--headless",
    "--disable-gpu",
    "--no-first-run",
    "--hide-scrollbars",
    `--remote-debugging-port=${DEBUG_PORT}`,
    "--window-size=1440,900",
    "about:blank",
  ],
  { stdio: "ignore" },
);

async function waitForChrome() {
  for (let i = 0; i < 75; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/version`);
      if (r.ok) return;
    } catch {}
    await sleep(200);
  }
  throw new Error("chrome never came up");
}

try {
  await waitForChrome();
  const client = await CDP({ port: DEBUG_PORT });
  const { Page, Runtime, Emulation } = client;
  await Page.enable();
  await Runtime.enable();
  await Emulation.setDeviceMetricsOverride({
    width: 1440,
    height: 900,
    deviceScaleFactor: 2,
    mobile: false,
  });

  const go = async (url) => {
    const loaded = Page.loadEventFired();
    await Page.navigate({ url });
    await loaded;
  };
  const shot = async (name) => {
    const { data } = await Page.captureScreenshot({ format: "png" });
    writeFileSync(`${OUT_DIR}/${name}`, Buffer.from(data, "base64"));
    console.log("✓", name);
  };

  /* 1 — Today, light, English */
  await go(APP_URL);
  await Runtime.evaluate({
    expression: seedScript(demoState, {
      lang: "en",
      theme: "light",
      accent: "#007aff",
      soundOn: false,
    }),
  });
  await go(APP_URL);
  await Runtime.evaluate({
    expression: "document.fonts.ready.then(() => 'fonts ok')",
    awaitPromise: true,
  });
  await sleep(900);
  await shot("today-light.png");

  /* 2 — Task drawer open */
  await Runtime.evaluate({
    expression:
      "[...document.querySelectorAll('main button')].find((b) => b.textContent.includes('sprint demo'))?.click()",
  });
  await sleep(900);
  await shot("drawer.png");

  /* 3 — Work log */
  await Runtime.evaluate({
    expression: `window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })); "ok"`,
  });
  await sleep(500);
  await Runtime.evaluate({
    expression:
      "[...document.querySelectorAll('aside button')].find((b) => b.textContent.includes('Work Log'))?.click()",
  });
  await sleep(900);
  await shot("worklog.png");

  /* 3b — Report dialog open over the work log */
  await Runtime.evaluate({
    expression:
      "[...document.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Report')?.click()",
  });
  await sleep(800);
  await shot("report.png");

  /* 4 — Today, dark, Persian (RTL) */
  await Runtime.evaluate({
    expression: seedScript(demoState, {
      lang: "fa",
      theme: "dark",
      accent: "#007aff",
      soundOn: false,
    }),
  });
  await go(APP_URL);
  await Runtime.evaluate({
    expression: "document.fonts.ready.then(() => 'fonts ok')",
    awaitPromise: true,
  });
  await sleep(900);
  await shot("today-dark-rtl.png");

  await client.close();
} finally {
  chrome.kill("SIGTERM");
}
console.log("done.");
