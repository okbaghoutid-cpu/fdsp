const KEY = "exam_guard_session_v1";

export function isLoggedIn() {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(KEY) === "granted";
  } catch {
    return false;
  }
}

export function grantSession() {
  try {
    window.localStorage.setItem(KEY, "granted");
  } catch {
    /* تجاهل */
  }
}

export function clearSession() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* تجاهل */
  }
}