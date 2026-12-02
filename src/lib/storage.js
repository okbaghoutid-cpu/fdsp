const KEY = "horoof_abdelmouhaimen_v1";

export const defaultSettings = {
  pin: "1234",
  sound: true,
  soundVolume: 100,
  speechSpeed: "normal",
  dailyGoal: 15,
  dailyStars: 20,
  weeklyLessons: 7,
  reminders: true,
};

export const emptyProgress = () => ({
  letters: {},
  lessons: {},
  wordsRead: [],
  stories: {},
  stars: 0,
  minutes: 0,
  tests: [],
  games: {},
  activity: {},
  badges: [],
  speech: { attempts: 0, good: 0 },
});

export const defaultState = {
  version: 1,
  children: [],
  currentChildId: null,
  progress: {},
  customWords: [],
  settings: defaultSettings,
};

export function loadState() {
  if (typeof window === "undefined") return defaultState;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw);
    return {
      ...defaultState,
      ...parsed,
      children: Array.isArray(parsed.children) ? parsed.children : [],
      progress: parsed.progress && typeof parsed.progress === "object" ? parsed.progress : {},
      customWords: Array.isArray(parsed.customWords) ? parsed.customWords : [],
      settings: { ...defaultSettings, ...(parsed.settings || {}) },
    };
  } catch {
    return defaultState;
  }
}

export function saveState(state) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* التخزين ممتلئ أو محجوب */
  }
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

const pad = (n) => String(n).padStart(2, "0");

export function dateKey(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function lastNDays(n) {
  const out = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    out.push(dateKey(d));
  }
  return out;
}

/* ---------- النسخ الاحتياطي ---------- */

export function buildBackup(state) {
  return {
    app: "حروف عبد المهيمن",
    version: 1,
    exportedAt: new Date().toISOString(),
    children: state.children,
    progress: state.progress,
    settings: { ...state.settings, pin: undefined },
    customWords: state.customWords,
  };
}

export function validateBackup(data) {
  if (!data || typeof data !== "object") return "الملف غير صالح: ليس ملف نسخة احتياطية.";
  if (!Array.isArray(data.children)) return "الملف غير صالح: لا يحتوي على ملفات أطفال.";
  if (!data.progress || typeof data.progress !== "object") return "الملف غير صالح: لا يحتوي على بيانات تقدم.";
  const bad = data.children.find((c) => !c || typeof c.id !== "string" || typeof c.name !== "string");
  if (bad) return "الملف غير صالح: بيانات أحد الأطفال ناقصة.";
  return null;
}