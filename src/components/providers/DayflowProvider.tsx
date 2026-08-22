"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { fetchCurrentProfile, fetchDayflowState } from "@/lib/dayflow-service";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { LeaveInput } from "@/lib/leave";
import type { PayrollInput } from "@/lib/payroll";
import type { DayflowState, LeaveStatus, User, UserRole } from "@/lib/types";

type FeedbackTone = "success" | "error";

interface DayflowContextValue {
  ready: boolean;
  configured: boolean;
  state: DayflowState;
  currentUser: User | null;
  feedback: string | null;
  feedbackTone: FeedbackTone;
  systemError: string | null;
  login: (email: string, password: string) => Promise<string | null>;
  logout: () => Promise<void>;
  checkIn: () => Promise<string | null>;
  checkOut: () => Promise<string | null>;
  applyLeave: (input: LeaveInput) => Promise<string | null>;
  reviewLeave: (id: string, status: LeaveStatus, comment: string) => Promise<string | null>;
  updateProfile: (input: Pick<User, "phone" | "address" | "avatar_url"> & Partial<Pick<User, "full_name">>) => Promise<string | null>;
  updateEmployee: (id: string, input: Partial<Pick<User, "full_name" | "role" | "department" | "designation" | "phone" | "address" | "joining_date">>) => Promise<string | null>;
  upsertPayroll: (input: PayrollInput) => Promise<string | null>;
}

const emptyState: DayflowState = { users: [], attendance: [], leaveRequests: [], payroll: [], leaveBalances: [], holidays: [] };
const DayflowContext = createContext<DayflowContextValue | null>(null);

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback;
}

export function DayflowProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const configured = isSupabaseConfigured();
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<DayflowState>(emptyState);
  const [sessionUserId, setSessionUserId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [feedbackTone, setFeedbackTone] = useState<FeedbackTone>("success");
  const [systemError, setSystemError] = useState<string | null>(configured ? null : "Supabase is not configured. Add the two required values to .env.local, then restart Dayflow.");

  const showFeedback = useCallback((message: string, tone: FeedbackTone = "success") => {
    setFeedback(message);
    setFeedbackTone(tone);
  }, []);

  const refreshState = useCallback(async (userId: string) => {
    if (!supabase) throw new Error("Supabase is not configured.");
    const profile = await fetchCurrentProfile(supabase, userId);
    const nextState = await fetchDayflowState(supabase, profile);
    setState(nextState);
    setSessionUserId(userId);
    setSystemError(null);
    return profile;
  }, [supabase]);

  const refreshAfterMutation = useCallback(async (userId: string) => {
    try {
      await refreshState(userId);
      return null;
    } catch (refreshError) {
      const message = errorMessage(refreshError, "The change was saved, but Dayflow could not refresh its data.");
      setSystemError(message);
      showFeedback(message, "error");
      return message;
    }
  }, [refreshState, showFeedback]);

  useEffect(() => {
    let active = true;
    if (!supabase) {
      setReady(true);
      return;
    }
    void (async () => {
      const { data, error } = await supabase.auth.getSession();
      if (!active) return;
      if (error) setSystemError(error.message);
      if (data.session) {
        try {
          await refreshState(data.session.user.id);
        } catch (loadError) {
          setSystemError(errorMessage(loadError, "Unable to load your Dayflow profile."));
          await supabase.auth.signOut();
        }
      }
      if (active) setReady(true);
    })();
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setSessionUserId(null);
        setState(emptyState);
      }
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [refreshState, supabase]);

  const currentUser = state.users.find((user) => user.id === sessionUserId) ?? null;

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 3600);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const value = useMemo<DayflowContextValue>(() => ({
    ready,
    configured,
    state,
    currentUser,
    feedback,
    feedbackTone,
    systemError,
    async login(email, password) {
      if (!supabase) return "Supabase is not configured. Add the required environment variables first.";
      setSystemError(null);
      const response = await fetch("/api/auth/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ identifier: email, password }) });
      const result = await response.json();
      if (!response.ok) return result.error ?? "Invalid login ID/email or password.";
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) return "Unable to establish a secure session.";
      try {
        const profile = await refreshState(data.user.id);
        router.replace(profile.must_change_password ? "/change-password" : profile.role === "admin" ? "/admin" : "/employees");
        return null;
      } catch (loadError) {
        await supabase.auth.signOut();
        const message = errorMessage(loadError, "Your Auth user is not linked to a Dayflow profile.");
        setSystemError(message);
        return message;
      }
    },
    async logout() {
      if (supabase) await supabase.auth.signOut();
      setSessionUserId(null);
      setState(emptyState);
      router.replace("/login");
    },
    async checkIn() {
      if (!supabase || !currentUser || currentUser.role !== "employee") return "Employee session required.";
      const { error } = await supabase.rpc("check_in_today");
      if (error) { showFeedback(error.message, "error"); return error.message; }
      const refreshError = await refreshAfterMutation(currentUser.id);
      if (refreshError) return refreshError;
      showFeedback("Checked in successfully.");
      return null;
    },
    async checkOut() {
      if (!supabase || !currentUser || currentUser.role !== "employee") return "Employee session required.";
      const { error } = await supabase.rpc("check_out_today");
      if (error) { showFeedback(error.message, "error"); return error.message; }
      const refreshError = await refreshAfterMutation(currentUser.id);
      if (refreshError) return refreshError;
      showFeedback("Checked out successfully.");
      return null;
    },
    async applyLeave(input) {
      if (!supabase || !currentUser || currentUser.role !== "employee") return "Employee session required.";
      const { error } = await supabase.from("leave_requests").insert({ ...input, reason: input.reason.trim(), employee_id: currentUser.id, status: "pending" });
      if (error) { showFeedback(error.message, "error"); return error.message; }
      const refreshError = await refreshAfterMutation(currentUser.id);
      if (refreshError) return refreshError;
      showFeedback("Leave request submitted.");
      return null;
    },
    async reviewLeave(id, status, comment) {
      if (!supabase || !currentUser || currentUser.role !== "admin") return "Administrator session required.";
      const { error } = await supabase.from("leave_requests").update({ status, admin_comment: comment.trim() || null, reviewed_by: currentUser.id }).eq("id", id);
      if (error) { showFeedback(error.message, "error"); return error.message; }
      const refreshError = await refreshAfterMutation(currentUser.id);
      if (refreshError) return refreshError;
      showFeedback(status === "approved" ? "Leave request approved." : "Leave request rejected.");
      return null;
    },
    async updateProfile(input) {
      if (!supabase || !currentUser) return "Authenticated session required.";
      const { error } = await supabase.from("profiles").update(input).eq("id", currentUser.id);
      if (error) { showFeedback(error.message, "error"); return error.message; }
      const refreshError = await refreshAfterMutation(currentUser.id);
      if (refreshError) return refreshError;
      showFeedback("Profile updated.");
      return null;
    },
    async updateEmployee(id, input) {
      if (!supabase || !currentUser || currentUser.role !== "admin") return "Administrator session required.";
      const { error } = await supabase.from("profiles").update(input).eq("id", id);
      if (error) { showFeedback(error.message, "error"); return error.message; }
      const refreshError = await refreshAfterMutation(currentUser.id);
      if (refreshError) return refreshError;
      showFeedback("Employee record updated.");
      return null;
    },
    async upsertPayroll(input) {
      if (!supabase || !currentUser || currentUser.role !== "admin") return "Administrator session required.";
      const { error } = await supabase.from("payroll").upsert({ employee_id: input.employee_id, payroll_month: input.month, basic_salary: input.basic_salary, hra: input.hra, allowances: input.allowances, deductions: input.deductions, payment_status: input.payment_status }, { onConflict: "employee_id,payroll_month" });
      if (error) { showFeedback(error.message, "error"); return error.message; }
      const refreshError = await refreshAfterMutation(currentUser.id);
      if (refreshError) return refreshError;
      showFeedback("Payroll record updated.");
      return null;
    },
  }), [configured, currentUser, feedback, feedbackTone, ready, refreshAfterMutation, refreshState, router, showFeedback, state, supabase, systemError]);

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
    else if (currentUser.must_change_password) router.replace("/change-password");
    else if (currentUser.role !== role) router.replace(currentUser.role === "admin" ? "/admin" : "/employees");
  }, [currentUser, ready, role, router]);
  if (!ready || !currentUser || currentUser.role !== role) return <RouteLoading />;
  return children;
}

function RouteLoading() {
  return <main className="flex min-h-screen items-center justify-center bg-[#f6f5f1]"><div className="flex items-center gap-3 text-sm font-semibold text-slate-500"><span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />Loading Dayflow…</div></main>;
}
