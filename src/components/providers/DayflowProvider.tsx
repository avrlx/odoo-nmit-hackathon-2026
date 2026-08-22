"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { authenticate, readSession, removeSession, writeSession } from "@/lib/auth";
import { initializeStorage, saveStorage } from "@/lib/storage";
import { today } from "@/lib/format";
import type { DemoState, LeaveRequest, LeaveStatus, PaymentStatus, User, UserRole } from "@/lib/types";

interface DayflowContextValue {
  ready: boolean;
  state: DemoState;
  currentUser: User | null;
  login: (email: string, password: string) => string | null;
  logout: () => void;
  checkIn: () => string | null;
  checkOut: () => string | null;
  applyLeave: (input: Pick<LeaveRequest, "leave_type" | "start_date" | "end_date" | "reason">) => void;
  reviewLeave: (id: string, status: LeaveStatus, comment: string) => void;
  updateProfile: (input: Pick<User, "phone" | "address" | "avatar_url">) => void;
  updateEmployee: (id: string, input: Partial<Pick<User, "full_name" | "role" | "department" | "designation" | "phone" | "address" | "joining_date">>) => void;
  upsertPayroll: (input: { employee_id: string; month: string; basic_salary: number; allowances: number; deductions: number; payment_status: PaymentStatus }) => void;
}

const emptyState: DemoState = { users: [], attendance: [], leaveRequests: [], payroll: [] };
const DayflowContext = createContext<DayflowContextValue | null>(null);

export function DayflowProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<DemoState>(emptyState);
  const [sessionUserId, setSessionUserId] = useState<string | null>(null);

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

  const value = useMemo<DayflowContextValue>(() => ({
    ready,
    state,
    currentUser,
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
      if (state.attendance.some((record) => record.employee_id === currentUser.id && record.date === today())) return "You have already checked in today.";
      persist((current) => ({ ...current, attendance: [{ id: crypto.randomUUID(), employee_id: currentUser.id, date: today(), check_in: new Date().toISOString(), check_out: null, status: "present" }, ...current.attendance] }));
      return null;
    },
    checkOut() {
      if (!currentUser || currentUser.role !== "employee") return "Employee session required.";
      const active = state.attendance.find((record) => record.employee_id === currentUser.id && record.date === today() && !record.check_out);
      if (!active) return "No active check-in found for today.";
      persist((current) => ({ ...current, attendance: current.attendance.map((record) => record.id === active.id ? { ...record, check_out: new Date().toISOString() } : record) }));
      return null;
    },
    applyLeave(input) {
      if (!currentUser) return;
      persist((current) => ({ ...current, leaveRequests: [{ ...input, id: crypto.randomUUID(), employee_id: currentUser.id, status: "pending", admin_comment: "", created_at: new Date().toISOString() }, ...current.leaveRequests] }));
    },
    reviewLeave(id, status, comment) {
      persist((current) => ({ ...current, leaveRequests: current.leaveRequests.map((request) => request.id === id ? { ...request, status, admin_comment: comment } : request) }));
    },
    updateProfile(input) {
      if (!currentUser) return;
      persist((current) => ({ ...current, users: current.users.map((user) => user.id === currentUser.id ? { ...user, ...input } : user) }));
    },
    updateEmployee(id, input) {
      persist((current) => ({ ...current, users: current.users.map((user) => user.id === id ? { ...user, ...input } : user) }));
    },
    upsertPayroll(input) {
      persist((current) => {
        const existing = current.payroll.find((record) => record.employee_id === input.employee_id && record.month === input.month);
        const record = { ...input, id: existing?.id ?? crypto.randomUUID(), net_salary: input.basic_salary + input.allowances - input.deductions };
        return { ...current, payroll: existing ? current.payroll.map((item) => item.id === existing.id ? record : item) : [record, ...current.payroll] };
      });
    },
  }), [currentUser, persist, ready, router, state]);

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
  return <main className="flex min-h-screen items-center justify-center bg-[#f7f8fc]"><div className="flex items-center gap-3 text-sm font-semibold text-slate-500"><span className="h-5 w-5 animate-spin rounded-full border-2 border-purple-200 border-t-purple-600" />Loading Dayflow…</div></main>;
}
