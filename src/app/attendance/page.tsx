"use client";

import { CalendarCheck, Clock3 } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { TodayStatus } from "@/components/dashboard/TodayStatus";
import { MonthlyCalendar } from "@/components/dashboard/MonthlyCalendar";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ProtectedRoute, useDayflow } from "@/components/providers/DayflowProvider";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { attendanceSummary, workingMinutes } from "@/lib/attendance";
import { formatDate, formatDateTime, formatMinutes, startOfMonth, today } from "@/lib/format";

const statusVariant = (status: string) => status === "present" ? "active" : status === "absent" ? "rejected" : status === "half_day" ? "pending" : "approved";

export default function AttendancePage() {
  const { currentUser, state, checkIn, checkOut } = useDayflow();
  if (!currentUser) return <ProtectedRoute role="employee"><span /></ProtectedRoute>;
  const records = state.attendance.filter((record) => record.employee_id === currentUser.id).sort((a, b) => b.date.localeCompare(a.date));
  const monthly = records.filter((record) => record.date >= startOfMonth());
  const current = records.find((record) => record.date === today()) ?? null;
  const summary = attendanceSummary(monthly);
  return <ProtectedRoute role="employee"><DashboardLayout role="employee" title="Attendance" userName={currentUser.full_name}>
    <div className="mb-7"><h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Your time, clearly recorded</h1><p className="mt-2 text-sm text-slate-500">Track today and understand your monthly rhythm.</p></div>
    <section className="grid gap-5 xl:grid-cols-[1.35fr_0.75fr]"><TodayStatus attendance={current} onCheckIn={() => checkIn()} onCheckOut={() => checkOut()} /><div className="grid grid-cols-2 gap-3"><Metric label="Present" value={summary.present} tone="text-emerald-700" /><Metric label="Leave" value={summary.leave} tone="text-blue-700" /><Metric label="Half day" value={summary.halfDay} tone="text-amber-700" /><Metric label="Absent" value={summary.absent} tone="text-rose-700" /><Card className="col-span-2 border-[#dcd8ce] p-4 shadow-none"><div className="flex items-end justify-between"><div><p className="text-xs font-semibold text-slate-500">Attendance rate</p><p className="mt-1 text-3xl font-bold">{summary.percentage}%</p></div><CalendarCheck className="text-indigo-600" /></div></Card></div></section>
    <section className="mt-5 grid gap-5 xl:grid-cols-[0.7fr_1.3fr]"><MonthlyCalendar records={records} /><Card className="overflow-hidden border-[#dcd8ce] shadow-none"><div className="flex items-center gap-3 border-b p-5"><Clock3 className="text-indigo-600" size={20} /><div><h2 className="font-bold">Attendance history</h2><p className="text-sm text-slate-500">Latest check-ins and recorded status</p></div></div>{records.length === 0 ? <EmptyState title="No attendance records for this month" description="Your first check-in will appear here." /> : <div className="divide-y">{records.slice(0, 16).map((record) => <div key={record.id} className="grid gap-3 px-5 py-4 sm:grid-cols-[1fr_0.8fr_0.8fr_auto] sm:items-center"><div><p className="font-semibold text-slate-800">{formatDate(record.date)}</p><p className="mt-0.5 text-xs text-slate-400">{record.check_in ? formatMinutes(workingMinutes(record)) : "No working time"}</p></div><div><p className="text-[10px] font-bold uppercase text-slate-400">In</p><p className="text-sm text-slate-600">{formatDateTime(record.check_in)}</p></div><div><p className="text-[10px] font-bold uppercase text-slate-400">Out</p><p className="text-sm text-slate-600">{formatDateTime(record.check_out)}</p></div><Badge variant={statusVariant(record.status)}>{record.status.replace("_", " ")}</Badge></div>)}</div>}</Card></section>
  </DashboardLayout></ProtectedRoute>;
}

function Metric({ label, value, tone }: { label: string; value: number; tone: string }) { return <Card className="border-[#dcd8ce] p-4 shadow-none"><p className={`text-3xl font-bold ${tone}`}>{value}</p><p className="mt-1 text-xs font-medium text-slate-500">{label}</p></Card>; }
