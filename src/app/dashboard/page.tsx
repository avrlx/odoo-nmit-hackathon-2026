"use client";

import { ArrowUpRight, CalendarDays, Clock3, Plane, TrendingUp } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { MonthlyCalendar } from "@/components/dashboard/MonthlyCalendar";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { TodayStatus } from "@/components/dashboard/TodayStatus";
import { ProtectedRoute, useDayflow } from "@/components/providers/DayflowProvider";
import { Card } from "@/components/ui/card";
import { attendanceSummary } from "@/lib/attendance";
import { holidays } from "@/data/holidays";
import { formatDate, startOfMonth, today } from "@/lib/format";
import { leaveDuration } from "@/lib/leave";

export default function EmployeeDashboardPage() {
  const { currentUser, state, checkIn, checkOut } = useDayflow();
  if (!currentUser) return <ProtectedRoute role="employee"><span /></ProtectedRoute>;
  const attendance = state.attendance.filter((record) => record.employee_id === currentUser.id && record.date >= startOfMonth()).sort((a, b) => b.date.localeCompare(a.date));
  const leaves = state.leaveRequests.filter((request) => request.employee_id === currentUser.id).sort((a, b) => b.created_at.localeCompare(a.created_at));
  const todayRecord = attendance.find((record) => record.date === today()) ?? null;
  const summary = attendanceSummary(attendance);
  const approvedDays = leaves.filter((leave) => leave.status === "approved" && leave.leave_type !== "Unpaid Leave").reduce((sum, leave) => sum + leaveDuration(leave.start_date, leave.end_date), 0);
  const pending = leaves.filter((leave) => leave.status === "pending").length;
  const nextHoliday = holidays.find((holiday) => holiday.date >= today()) ?? holidays[0];
  const greeting = new Date().getHours() < 12 ? "Good morning" : new Date().getHours() < 17 ? "Good afternoon" : "Good evening";
  const dayLabel = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "2-digit", month: "long" }).format(new Date());

  return <ProtectedRoute role="employee"><DashboardLayout role="employee" title="Home" userName={currentUser.full_name}>
    <div className="mb-7"><p className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{greeting}, {currentUser.full_name.split(" ")[0]}</p><p className="mt-2 text-sm font-medium text-slate-500">{dayLabel} · Your day at a glance</p></div>
    <section className="grid gap-5 xl:grid-cols-[1.45fr_0.75fr]"><TodayStatus attendance={todayRecord} onCheckIn={() => checkIn()} onCheckOut={() => checkOut()} /><div className="grid grid-cols-2 gap-4"><Card className="col-span-2 border-[#dcd8ce] p-5 shadow-none"><div className="flex items-center justify-between"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><TrendingUp size={19} /></span><span className="text-xs font-semibold text-emerald-700">This month</span></div><div className="mt-5 flex items-end justify-between"><div><p className="text-4xl font-bold text-slate-900">{summary.percentage}%</p><p className="mt-1 text-sm text-slate-500">Attendance · {summary.present} present</p></div><ArrowUpRight className="text-slate-300" /></div></Card><Card className="border-[#dcd8ce] p-4 shadow-none"><Plane size={18} className="text-indigo-600" /><p className="mt-4 text-2xl font-bold">{Math.max(0, 20 - approvedDays)}</p><p className="text-xs text-slate-500">Leave days left</p></Card><Card className="border-[#dcd8ce] p-4 shadow-none"><Clock3 size={18} className="text-amber-600" /><p className="mt-4 text-2xl font-bold">{pending}</p><p className="text-xs text-slate-500">Pending requests</p></Card></div></section>
    <section className="mt-5 grid gap-5 xl:grid-cols-[1fr_0.8fr_0.65fr]"><RecentActivity attendance={attendance} leaves={leaves} /><MonthlyCalendar records={attendance} /><Card className="border-[#dcd8ce] p-5 shadow-none"><p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Next pause</p><span className="mt-6 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700"><CalendarDays size={20} /></span><h2 className="mt-4 text-lg font-bold">{nextHoliday.name}</h2><p className="mt-1 text-sm text-slate-500">{formatDate(nextHoliday.date, { weekday: "long", day: "2-digit", month: "long" })}</p><p className="mt-6 border-t pt-4 text-xs leading-5 text-slate-500">Plan ahead and keep your team in the loop before the holiday.</p></Card></section>
  </DashboardLayout></ProtectedRoute>;
}
