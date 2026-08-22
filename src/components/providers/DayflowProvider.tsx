"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { authenticate, readSession, removeSession, writeSession } from "@/lib/auth";
import { initializeStorage, resetStorage, saveStorage } from "@/lib/storage";
import { checkIn as addCheckIn, checkOut as addCheckOut } from "@/lib/attendance";
import { addLeave, reviewLeave as updateLeave, type LeaveInput } from "@/lib/leave";
import { upsertPayroll as savePayroll, type PayrollInput } from "@/lib/payroll";
import type { DemoState, LeaveRequest, LeaveStatus, PaymentStatus, User, UserRole } from "@/lib/types";

interface DayflowContextValue {
  ready: boolean;
  state: DemoState;
  currentUser: User | null;
  feedback: string | null;
  login: (email: string, password: string) => string | null;
  logout: () => void;
  checkIn: () => string | null;
  checkOut: () => string | null;
  applyLeave: (input: LeaveInput) => void;
  reviewLeave: (id: string, status: LeaveStatus, comment: string) => void;
  updateProfile: (input: Pick<User, "phone" | "address" | "avatar_url"> & Partial<Pick<User, "full_name">>) => void;
  updateEmployee: (id: string, input: Partial<Pick<User, "full_name" | "role" | "department" | "designation" | "phone" | "address" | "joining_date">>) => void;
  upsertPayroll: (input: PayrollInput) => void;
  resetDemo: () => void;
}

const emptyState: DemoState = { users: [], attendance: [], leaveRequests: [], payroll: [] };
const DayflowContext = createContext<DayflowContextValue | null>(null);

export function DayflowProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<DemoState>(emptyState);
  const [sessionUserId, setSessionUserId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    setState(initializeStorage());
    setSessionUserId(readSession()?.userId ?? null);
    setReady(true);
  }, []);

  const persist = useCallback((updater: (current: DemoState) => DemoState) => {
    setState((current) => {
      const next = updater(current);
      saveStorage(next);
      return next;
    });
  }, []);

  const currentUser = state.users.find((user) => user.id === sessionUserId) ?? null;

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 3200);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const value = useMemo<DayflowContextValue>(() => ({
    ready,
    state,
    currentUser,
    feedback,
    login(email, password) {
      const user = authenticate(state.users, email, password);
      if (!user) return "Invalid email or password.";
      writeSession({ userId: user.id });
      setSessionUserId(user.id);
      router.push(user.role === "admin" ? "/admin" : "/dashboard");
      return null;
    },
    logout() {
      removeSession();
      setSessionUserId(null);
      router.push("/login");
    },
    checkIn() {
      if (!currentUser || currentUser.role !== "employee") return "Employee session required.";
      const result = addCheckIn(state.attendance, currentUser.id);
      if (result.error) { setFeedback(result.error); return result.error; }
      persist((current) => ({ ...current, attendance: result.records }));
      setFeedback("Checked in — have a productive day.");
      return null;
    },
    checkOut() {
      if (!currentUser || currentUser.role !== "employee") return "Employee session required.";
      const result = addCheckOut(state.attendance, currentUser.id);
      if (result.error) { setFeedback(result.error); return result.error; }
      persist((current) => ({ ...current, attendance: result.records }));
      setFeedback("Checked out — your workday is recorded.");
      return null;
    },
    applyLeave(input) {
      if (!currentUser) return;
      persist((current) => ({ ...current, leaveRequests: addLeave(current.leaveRequests, currentUser.id, input) }));
      setFeedback("Leave request submitted for review.");
    },
    reviewLeave(id, status, comment) {
      persist((current) => ({ ...current, leaveRequests: updateLeave(current.leaveRequests, id, status, comment) }));
      setFeedback(status === "approved" ? "Leave request approved." : "Leave request rejected.");
    },
    updateProfile(input) {
      if (!currentUser) return;
      persist((current) => ({ ...current, users: current.users.map((user) => user.id === currentUser.id ? { ...user, ...input } : user) }));
      setFeedback("Profile details saved.");
    },
    updateEmployee(id, input) {
      persist((current) => ({ ...current, users: current.users.map((user) => user.id === id ? { ...user, ...input } : user) }));
      setFeedback("Employee record updated.");
    },
    upsertPayroll(input) {
      persist((current) => ({ ...current, payroll: savePayroll(current.payroll, input) }));
      setFeedback("Payroll record updated.");
    },
    resetDemo() {
      setState(resetStorage());
      setFeedback("Demo data restored to its original state.");
    },
  }), [currentUser, feedback, persist, ready, router, state]);

  return <DayflowContext.Provider value={value}>{children}</DayflowContext.Provider>;
}

export function useDayflow() {
  const context = useContext(DayflowContext);
  if (!context) throw new Error("useDayflow must be used inside DayflowProvider");
  return context;
}

export function ProtectedRoute({ role, children }: { role: UserRole; children: ReactNode }) {
  const { ready, currentUser } = useDayflow();
  const router = useRouter();
  useEffect(() => {
    if (!ready) return;
    if (!currentUser) router.replace("/login");
    else if (currentUser.role !== role) router.replace(currentUser.role === "admin" ? "/admin" : "/dashboard");
  }, [currentUser, ready, role, router]);
  if (!ready || !currentUser || currentUser.role !== role) return <RouteLoading />;
  return children;
}

function RouteLoading() {
  return <main className="flex min-h-screen items-center justify-center bg-[#f6f5f1] dark:bg-[var(--background)]"><div className="flex items-center gap-3 text-sm font-semibold text-slate-500"><span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />Loading StaffGrid…</div></main>;
}
