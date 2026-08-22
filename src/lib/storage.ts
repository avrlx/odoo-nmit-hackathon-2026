import { attendance } from "@/data/attendance";
import { leaveRequests } from "@/data/leaveRequests";
import { payroll } from "@/data/payroll";
import { users } from "@/data/users";
import type { DemoState } from "./types";

const STORAGE_KEY = "dayflow_demo_data_v1";

const defaults = (): DemoState => ({
  users: structuredClone(users),
  attendance: structuredClone(attendance),
  leaveRequests: structuredClone(leaveRequests),
  payroll: structuredClone(payroll),
});

export function initializeStorage(): DemoState {
  if (typeof window === "undefined") return defaults();
  const existing = window.localStorage.getItem(STORAGE_KEY);
  if (existing) {
    try {
      const stored = JSON.parse(existing) as DemoState;
      const passwordsByEmail = new Map(users.map((user) => [user.email.toLowerCase(), user.password]));
      let credentialsChanged = false;
      const syncedUsers = stored.users.map((user) => {
        const password = passwordsByEmail.get(user.email.toLowerCase());
        if (!password || password === user.password) return user;
        credentialsChanged = true;
        return { ...user, password };
      });
      if (!credentialsChanged) return stored;
      const migrated = { ...stored, users: syncedUsers };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
      return migrated;
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }
  const initial = defaults();
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  return initial;
}

export function saveStorage(state: DemoState) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetStorage() {
  const initial = defaults();
  if (typeof window !== "undefined") window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  return initial;
}
