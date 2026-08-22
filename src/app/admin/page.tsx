"use client";

import Link from "next/link";
import { ArrowRight, CalendarCheck2, CalendarClock, UserCheck, UserX, UsersRound } from "lucide-react";
import { LeaveRequestsTable, EmployeesTable } from "@/components/admin/AdminTables";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ProtectedRoute, useDayflow } from "@/components/providers/DayflowProvider";
import { Card } from "@/components/ui/card";
import { today } from "@/lib/format";

export default function AdminDashboardPage() {
  const { currentUser, state } = useDayflow();
  if (!currentUser) return <ProtectedRoute role="admin"><span /></ProtectedRoute>;
  const employees = state.users.filter((user) => user.role === "employee");
  const present = state.attendance.filter((record) => record.date === today() && record.status === "present").length;
  const onLeave = state.leaveRequests.filter((leave) => leave.status === "approved" && leave.start_date <= today() && leave.end_date >= today()).length;
  const absent = Math.max(0, employees.length - present - onLeave);
  const pending = state.leaveRequests.filter((leave) => leave.status === "pending");
  const employeeMap = new Map(employees.map((employee) => [employee.id, employee]));
  const recentLeaves = [...state.leaveRequests].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 4).map((leave) => ({ ...leave, employee: employeeMap.get(leave.employee_id) }));
  const greeting = new Date().getHours() < 12 ? "Good morning" : "Good afternoon";
  const total = Math.max(1, employees.length);
  return <ProtectedRoute role="admin"><DashboardLayout role="admin" title="Overview" userName={currentUser.full_name}>
    <div className="mb-7"><h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{greeting}, {currentUser.full_name.split(" ")[0]}</h1><p className="mt-2 text-sm text-slate-500">Your workforce, decisions and follow-ups for today.</p></div>
    <section className="grid gap-5 xl:grid-cols-[1.4fr_0.6fr]"><Card className="border-[#dcd8ce] bg-[#202231] p-6 text-white shadow-none sm:p-8"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-300">Workforce today</p><p className="mt-3 text-5xl font-bold">{employees.length}</p><p className="mt-1 text-sm text-slate-400">people across {new Set(employees.map((employee) => employee.department)).size} departments</p></div><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10"><UsersRound size={23} /></span></div><div className="mt-9 flex h-3 overflow-hidden rounded-full bg-white/10"><span className="bg-emerald-400" style={{ width: `${present / total * 100}%` }} /><span className="bg-blue-400" style={{ width: `${onLeave / total * 100}%` }} /><span className="bg-rose-300" style={{ width: `${absent / total * 100}%` }} /></div><div className="mt-5 grid grid-cols-3 gap-3"><WorkforceItem icon={UserCheck} label="Present" value={present} tone="text-emerald-300" /><WorkforceItem icon={CalendarCheck2} label="On leave" value={onLeave} tone="text-blue-300" /><WorkforceItem icon={UserX} label="Absent" value={absent} tone="text-rose-300" /></div></Card><Card className="border-[#dcd8ce] p-6 shadow-none"><p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">Pending actions</p><div className="mt-6 flex items-center justify-between"><div><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><CalendarClock size={19} /></span><p className="mt-4 text-3xl font-bold">{pending.length}</p><p className="text-sm text-slate-500">Leave requests</p></div><Link href="/admin/leave" className="flex h-10 w-10 items-center justify-center rounded-full border text-slate-500 hover:border-indigo-300 hover:text-indigo-700" aria-label="Review leave requests"><ArrowRight size={18} /></Link></div><p className="mt-7 border-t pt-4 text-xs leading-5 text-slate-500">Reviewing requests keeps employee balances and workforce availability current.</p></Card></section>
    <section className="mt-5 grid gap-5 xl:grid-cols-[1.1fr_0.9fr]"><LeaveRequestsTable requests={recentLeaves} /><EmployeesTable employees={employees.slice(0, 5)} /></section>
  </DashboardLayout></ProtectedRoute>;
}

function WorkforceItem({ icon: Icon, label, value, tone }: { icon: typeof UserCheck; label: string; value: number; tone: string }) { return <div><Icon size={17} className={tone} /><p className="mt-2 text-2xl font-bold">{value}</p><p className="text-xs text-slate-400">{label}</p></div>; }
