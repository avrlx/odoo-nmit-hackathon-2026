import type { DemoSession, User } from "./types";

const SESSION_KEY = "dayflow_demo_session";

export function authenticate(users: User[], email: string, password: string) {
  return users.find((user) => user.email.toLowerCase() === email.toLowerCase() && user.password === password) ?? null;
}

export function readSession(): DemoSession | null {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(SESSION_KEY);
    return value ? JSON.parse(value) as DemoSession : null;
  } catch {
    return null;
  }
}

export function writeSession(session: DemoSession) {
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function removeSession() {
  window.localStorage.removeItem(SESSION_KEY);
}
