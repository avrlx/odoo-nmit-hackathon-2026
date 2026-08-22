"use client";

import { CalendarCheck, CalendarClock, CalendarRange, Plane } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { MonthlyCalendar } from "@/components/dashboard/MonthlyCalendar";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { StatCard } from "@/components/dashboard/StatCard";
import { TodayStatus } from "@/components/dashboard/TodayStatus";
import { ProtectedRoute, useDayflow } from "@/components/providers/DayflowProvider";
import { startOfMonth, today } from "@/lib/format";

export default function EmployeeDashboardPage() {
  const { currentUser, state, checkIn, checkOut } = useDayflow();
  if (!currentUser) return <ProtectedRoute role="employee"><span /></ProtectedRoute>;
  const attendance = state.attendance.filter((record) => record.employee_id === currentUser.id && record.date >= startOfMonth()).sort((a, b) => b.date.localeCompare(a.date));
  const leaves = state.leaveRequests.filter((request) => request.employee_id === currentUser.id).sort((a, b) => b.created_at.localeCompare(a.created_at));
  const todayRecord = attendance.find((record) => record.date === today()) ?? null;
  const presentDays = attendance.filter((record) => record.status === "present").length;
  const pending = leaves.filter((leave) => leave.status === "pending").length;
  const approvedDays = leaves.filter((leave) => leave.status === "approved" && leave.leave_type !== "Unpaid").reduce((sum, leave) => sum + Math.floor((new Date(leave.end_date).getTime() - new Date(leave.start_date).getTime()) / 86400000) + 1, 0);
  return <ProtectedRoute role="employee"><DashboardLayout role="employee" title="Dashboard" userName={currentUser.full_name}><div className="mb-7"><p className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Welcome back, {currentUser.full_name.split(" ")[0]}</p><p className="mt-2 text-sm text-slate-500">Here&apos;s what&apos;s happening with your workday today.</p></div><section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard title="Attendance" value={presentDays} description="Present This Month" icon={CalendarCheck} tone="emerald" /><StatCard title="Leave Balance" value={Math.max(0, 20 - approvedDays)} description="Days Left" icon={Plane} tone="purple" /><StatCard title="Pending Requests" value={pending} description="Requests" icon={CalendarClock} tone="amber" /><StatCard title="Approved Leaves" value={approvedDays} description="Days Used" icon={CalendarRange} tone="blue" /></section><section className="mt-6 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]"><div className="grid gap-6"><TodayStatus attendance={todayRecord} onCheckIn={() => checkIn()} onCheckOut={() => checkOut()} /><RecentActivity attendance={attendance} leaves={leaves} /></div><MonthlyCalendar attendanceDates={attendance.map((record) => record.date)} /></section></DashboardLayout></ProtectedRoute>;
}
