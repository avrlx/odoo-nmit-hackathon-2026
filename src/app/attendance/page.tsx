"use client";

import { CalendarCheck, Clock3 } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ProtectedRoute, useDayflow } from "@/components/providers/DayflowProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatDate, formatDateTime, today } from "@/lib/format";

export default function AttendancePage() {
  const { currentUser, state, checkIn, checkOut } = useDayflow();
  if (!currentUser) return <ProtectedRoute role="employee"><span /></ProtectedRoute>;
  const records = state.attendance.filter((record) => record.employee_id === currentUser.id).sort((a, b) => b.date.localeCompare(a.date));
  const current = records.find((record) => record.date === today());
  return <ProtectedRoute role="employee"><DashboardLayout role="employee" title="Attendance" userName={currentUser.full_name}><div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]"><Card className="p-5 sm:p-6"><div className="flex justify-between"><div><p className="text-sm text-slate-500">Today</p><p className="mt-2 text-xl font-bold">{formatDate(today())}</p></div><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-600"><Clock3 size={21} /></span></div><div className="mt-7 grid grid-cols-2 gap-4"><div className="rounded-xl bg-slate-50 p-4"><p className="text-xs uppercase text-slate-400">Check in</p><p className="mt-2 font-bold">{formatDateTime(current?.check_in ?? null)}</p></div><div className="rounded-xl bg-slate-50 p-4"><p className="text-xs uppercase text-slate-400">Check out</p><p className="mt-2 font-bold">{formatDateTime(current?.check_out ?? null)}</p></div></div><div className="mt-5">{!current ? <Button className="w-full" onClick={checkIn}>Check In</Button> : !current.check_out ? <Button className="w-full" onClick={checkOut}>Check Out</Button> : <Button disabled className="w-full">Workday Complete</Button>}</div></Card><Card className="overflow-hidden"><div className="flex items-center gap-3 p-5 sm:p-6"><CalendarCheck className="text-purple-600" size={20} /><div><h2 className="font-bold">Attendance history</h2><p className="text-sm text-slate-500">Your weekly and monthly records</p></div></div>{records.length === 0 ? <EmptyState title="No attendance yet" description="Your first check-in will appear here." /> : <div className="overflow-x-auto"><table className="w-full min-w-[580px] text-left text-sm"><thead className="border-y bg-slate-50 text-xs uppercase text-slate-400"><tr><th className="px-6 py-3">Date</th><th className="px-6 py-3">Check In</th><th className="px-6 py-3">Check Out</th><th className="px-6 py-3">Status</th></tr></thead><tbody className="divide-y">{records.map((record) => <tr key={record.id}><td className="px-6 py-4 font-semibold">{formatDate(record.date)}</td><td className="px-6 py-4">{formatDateTime(record.check_in)}</td><td className="px-6 py-4">{formatDateTime(record.check_out)}</td><td className="px-6 py-4"><Badge variant={record.status === "present" ? "active" : "neutral"}>{record.status.replace("_", " ")}</Badge></td></tr>)}</tbody></table></div>}</Card></div></DashboardLayout></ProtectedRoute>;
}
