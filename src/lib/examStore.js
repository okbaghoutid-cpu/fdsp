import { base44 } from "@/api/base44Client";

export const ALL_KEYS = ["professors", "spaces", "sessions", "days", "periods", "subjects"];

const FETCHERS = {
  professors: () => base44.entities.Professor.list("-created_date", 1000),
  spaces: () => base44.entities.Space.list("order", 300),
  sessions: () => base44.entities.ExamSession.list("-created_date", 100),
  days: () => base44.entities.ExamDay.list("date", 400),
  periods: () => base44.entities.Period.list("order", 1000),
  subjects: () => base44.entities.ExamSubject.list("-created_date", 1000),
};

const state = {
  data: {
    professors: [],
    spaces: [],
    sessions: [],
    days: [],
    periods: [],
    subjects: [],
  },
  loaded: {},
  error: null,
};

const inflight = {};
const lastAttempt = {};
const listeners = new Set();

function notify() {
  listeners.forEach((listener) => listener());
}

function loadKey(key, attempt = 0) {
  if (inflight[key]) return inflight[key];
  lastAttempt[key] = Date.now();
  const promise = FETCHERS[key]()
    .then((rows) => {
      state.data[key] = rows || [];
      state.loaded[key] = true;
      state.error = null;
    })
    .catch((error) => {
      state.error = error?.message || "تعذر تحميل البيانات";
      if (attempt === 0) {
        setTimeout(() => {
          delete inflight[key];
          loadKey(key, 1);
        }, 4000);
      } else {
        state.loaded[key] = true;
      }
    })
    .finally(() => {
      if (inflight[key] === promise) delete inflight[key];
      notify();
    });
  inflight[key] = promise;
  return promise;
}

export function getState() {
  return state;
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function ensureLoaded(keys) {
  const now = Date.now();
  const pending = keys.filter(
    (key) => !state.loaded[key] && !inflight[key] && (!lastAttempt[key] || now - lastAttempt[key] > 5000),
  );
  return Promise.all(pending.map(loadKey));
}

export function refresh(keys = ALL_KEYS) {
  const list = Array.isArray(keys) ? keys : [keys];
  list.forEach((key) => {
    state.loaded[key] = false;
  });
  return Promise.all(list.map(loadKey));
}