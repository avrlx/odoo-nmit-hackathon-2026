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
      return JSON.parse(existing) as DemoState;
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
