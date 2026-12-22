import type { Lang } from "../types";

/**
 * UI strings. `fa` is typed as the same shape as `en`, so a missing
 * translation is a compile error, not a runtime surprise.
 */
const en = {
  appName: "Dabir",
  tagline: "Tasks & Todos",

  // Views
  today: "Today",
  tomorrow: "Tomorrow",
  inbox: "Inbox",
  upcoming: "Upcoming",
  completed: "Completed",
  log: "Work Log",
  lists: "Lists",

  // Capture bar
  addTask: "Add a task…",
  add: "Add",
  dueDate: "Date",
  priority: "Priority",
  listLabel: "List",
  inboxList: "Inbox",

  // Priorities
  pNone: "None",
  pLow: "Low",
  pMedium: "Medium",
  pHigh: "High",

  // Progress & rewards
  progressDone: "{done} / {total} done",
  level: "Level",
  xpToNext: "{xp} XP to Level {n}",
  maxLevel: "Highest level reached",
  streakDays: "{n}-day streak",
  streakOne: "1-day streak",
  tasksCompleted: "{n} tasks completed",
  tasksOne: "1 task completed",

  // Sidebar / lists
  newList: "New list",
  createList: "Create",
  listNamePlaceholder: "List name…",
  deleteList: "Delete list",
  deleteListHint: "Its tasks move to Inbox",

  // Task groups
  overdue: "Overdue",
  todayGroup: "Today",
  noDate: "No date",
  showCompleted: "Show completed",
  hideCompleted: "Hide completed",

  // Drawer
  close: "Close",
  subtasks: "Subtasks",
  addSubtask: "Add subtask…",
  notes: "Notes",
  notePlaceholder: "Write, or press Enter for a new block…",
  blocksHint: "Blocks: # heading · - bullet · [] to-do · ``` code · **bold** *italic* `code`",
  deleteTask: "Delete task",
  deleteTaskConfirm: "Sure?",
  createdLabel: "Created {date}",

  // Focus timer
  focusStart: "Focus 25",
  focusPause: "Pause",
  focusResume: "Resume",
  focusStop: "Stop",
  focusDone: "Focus session complete",
  focusSession: "Focus session",
  focusMinutes: "{n}m focus",

  // Task row controls
  estimate: "Estimate",
  estimateClear: "No estimate",
  hours: "Hours",
  minutes: "Minutes",
  start: "Start",
  stop: "Stop",
  delete: "Delete",
  doubleClickHint: "Double-click for more options",

  // Reports
  report: "Report",
  reportTitle: "Work report",
  reportDay: "Day",
  reportWeek: "Week",
  reportMonth: "Month",
  reportYear: "Year",
  reportCompleted: "Completed tasks",
  reportSessions: "Focus sessions",
  reportFocusTime: "Focus time",
  reportEstimate: "Estimated time",
  reportDownload: "Download .md",
  reportCopy: "Copy",
  reportCopied: "Copied",
  reportEmpty: "Nothing logged in this period.",
  reportRange: "{from} → {to}",

  // Work log
  logSummary: "{tasks} tasks · {sessions} focus sessions",
  logTasksOne: "1 task",
  logTasksN: "{n} tasks",
  logSessionsOne: "1 focus session",
  logSessionsN: "{n} focus sessions",
  emptyLogTitle: "Your work log is empty",
  emptyLogSub: "Completed tasks and finished focus sessions appear here, day by day.",

  // Settings
  settings: "Settings",
  appearance: "Appearance",
  themeLight: "Light",
  themeDark: "Dark",
  language: "Language",
  english: "English",
  persian: "فارسی",
  accentColor: "Accent color",
  completionSound: "Completion sound",
  shortcuts: "Shortcuts",
  shortcutQuickAdd: "Quick add task",
  shortcutEsc: "Close panel",
  shortcutSpace: "Complete focused task",

  // Empty states
  emptyTodayTitle: "All clear for today",
  emptyTodaySub: "Enjoy the calm — or plan what's next.",
  emptyInboxTitle: "Inbox zero",
  emptyInboxSub: "Nothing unsorted. Beautiful.",
  emptyUpcomingTitle: "Nothing scheduled ahead",
  emptyUpcomingSub: "Your next 7 days are clear.",
  emptyCompletedTitle: "Nothing completed yet",
  emptyCompletedSub: "Check something off — it feels great.",
  emptyListTitle: "Nothing here yet",
  emptyListSub: "Add your first task to this list.",
};

export type Dict = typeof en;
export type StrKey = keyof Dict;

const fa: Dict = {
  appName: "دبیر",
  tagline: "کارها و یادآورها",

  today: "امروز",
  tomorrow: "فردا",
  inbox: "صندوق ورودی",
  upcoming: "پیش رو",
  completed: "انجام‌شده",
  log: "دفتر کار",
  lists: "فهرست‌ها",

  addTask: "افزودن کار…",
  add: "افزودن",
  dueDate: "تاریخ",
  priority: "اولویت",
  listLabel: "فهرست",
  inboxList: "صندوق ورودی",

  pNone: "بدون",
  pLow: "کم",
  pMedium: "متوسط",
  pHigh: "زیاد",

  progressDone: "{done} از {total} انجام شد",
  level: "سطح",
  xpToNext: "{xp} امتیاز تا سطح {n}",
  maxLevel: "بالاترین سطح",
  streakDays: "{n} روز پیوسته",
  streakOne: "۱ روز پیوسته",
  tasksCompleted: "{n} کار انجام شده",
  tasksOne: "۱ کار انجام شده",

  newList: "فهرست جدید",
  createList: "ایجاد",
  listNamePlaceholder: "نام فهرست…",
  deleteList: "حذف فهرست",
  deleteListHint: "کارهای آن به صندوق ورودی می‌روند",

  overdue: "عقب‌افتاده",
  todayGroup: "امروز",
  noDate: "بدون تاریخ",
  showCompleted: "نمایش انجام‌شده‌ها",
  hideCompleted: "پنهان کردن انجام‌شده‌ها",

  close: "بستن",
  subtasks: "زیرکارها",
  addSubtask: "افزودن زیرکار…",
  notes: "یادداشت‌ها",
  notePlaceholder: "بنویسید… برای بلوک جدید Enter را بزنید",
  blocksHint: "بلوک‌ها: # عنوان · - فهرست · [] چک‌لیست · ``` کد · **پررنگ** *مورب* `کد`",
  deleteTask: "حذف کار",
  deleteTaskConfirm: "مطمئنید؟",
  createdLabel: "ساخته‌شده در {date}",

  focusStart: "تمرکز ۲۵",
  focusPause: "توقف موقت",
  focusResume: "ادامه",
  focusStop: "پایان",
  focusDone: "جلسه تمرکز تمام شد",
  focusSession: "جلسه تمرکز",
  focusMinutes: "تمرکز {n} دقیقه",

  estimate: "برآورد",
  estimateClear: "بدون برآورد",
  hours: "ساعت",
  minutes: "دقیقه",
  start: "شروع",
  stop: "توقف",
  delete: "حذف",
  doubleClickHint: "برای گزینه‌های بیشتر دوبار کلیک کنید",

  report: "گزارش",
  reportTitle: "گزارش کار",
  reportDay: "روز",
  reportWeek: "هفته",
  reportMonth: "ماه",
  reportYear: "سال",
  reportCompleted: "کارهای انجام‌شده",
  reportSessions: "جلسات تمرکز",
  reportFocusTime: "زمان تمرکز",
  reportEstimate: "برآورد زمان",
  reportDownload: "دریافت فایل",
  reportCopy: "کپی",
  reportCopied: "کپی شد",
  reportEmpty: "در این بازه چیزی ثبت نشده است.",
  reportRange: "{from} تا {to}",

  logSummary: "{tasks} · {sessions}",
  logTasksOne: "۱ کار",
  logTasksN: "{n} کار",
  logSessionsOne: "۱ جلسه تمرکز",
  logSessionsN: "{n} جلسه تمرکز",
  emptyLogTitle: "دفتر کار خالی است",
  emptyLogSub: "کارهای انجام‌شده و جلسات تمرکز، روزبه‌روز اینجا ثبت می‌شوند.",

  settings: "تنظیمات",
  appearance: "نمایش",
  themeLight: "روشن",
  themeDark: "تاریک",
  language: "زبان",
  english: "English",
  persian: "فارسی",
  accentColor: "رنگ اصلی",
  completionSound: "صدای تکمیل",
  shortcuts: "میان‌برها",
  shortcutQuickAdd: "افزودن سریع کار",
  shortcutEsc: "بستن پنل",
  shortcutSpace: "انجام کارِ در حال انتخاب",

  emptyTodayTitle: "امروز همه‌چیز مرتب است",
  emptyTodaySub: "از آرامش لذت ببرید — یا برنامه بعدی را بچینید.",
  emptyInboxTitle: "صندوق ورودی خالی",
  emptyInboxSub: "چیز مرتب‌نشده‌ای نیست. عالی.",
  emptyUpcomingTitle: "چیزی در پیش نیست",
  emptyUpcomingSub: "۷ روز آینده‌ی شما خالی است.",
  emptyCompletedTitle: "هنوز چیزی انجام نشده",
  emptyCompletedSub: "یک کار را تیک بزنید — حس خوبی دارد.",
  emptyListTitle: "هنوز اینجا چیزی نیست",
  emptyListSub: "اولین کار را به این فهرست اضافه کنید.",
};

export const dicts: Record<Lang, Dict> = { en, fa };
