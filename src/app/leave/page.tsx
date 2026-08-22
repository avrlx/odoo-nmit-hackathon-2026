"use client";

import { useState } from "react";
import { CalendarPlus, Clock3, HeartPulse, Plane, Umbrella } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { LeaveDialog } from "@/components/leave/LeaveDialog";
import { ProtectedRoute, useDayflow } from "@/components/providers/DayflowProvider";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatDate, formatDateTime } from "@/lib/format";
import { leaveDuration } from "@/lib/leave";

export default function LeavePage() {
  const { currentUser, state } = useDayflow(); const [open, setOpen] = useState(false);
  if (!currentUser) return <ProtectedRoute role="employee"><span /></ProtectedRoute>;
  const requests = state.leaveRequests.filter((request) => request.employee_id === currentUser.id).sort((a, b) => b.created_at.localeCompare(a.created_at));
  const paid = state.leaveBalances.find((balance) => balance.name === "Paid Time Off")?.available ?? 0;
  const sick = state.leaveBalances.find((balance) => balance.name === "Sick Leave")?.available ?? 0;
  const approved = requests.filter((request) => request.status === "approved").reduce((total, request) => total + leaveDuration(request.start_date, request.end_date), 0);
  const pending = requests.filter((request) => request.status === "pending").length;
  return <ProtectedRoute role="employee"><DashboardLayout role="employee" title="Leave" userName={currentUser.full_name}>
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Time away, without the paperwork</h1><p className="mt-2 text-sm text-slate-500">Plan leave and follow every request in one place.</p></div><Button onClick={() => setOpen(true)}><CalendarPlus className="mr-2" size={17} />Request leave</Button></div>
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><LeaveMetric icon={Umbrella} value={paid} label="Paid time off available" tone="bg-indigo-50 text-indigo-700" /><LeaveMetric icon={HeartPulse} value={sick} label="Sick leave available" tone="bg-purple-50 text-purple-700" /><LeaveMetric icon={Plane} value={approved} label="Approved days" tone="bg-emerald-50 text-emerald-700" /><LeaveMetric icon={Clock3} value={pending} label="Awaiting review" tone="bg-amber-50 text-amber-700" /></section>
    <Card className="mt-5 overflow-hidden border-[#dcd8ce] shadow-none"><div className="border-b p-5"><h2 className="text-lg font-bold">Your requests</h2><p className="text-sm text-slate-500">Latest updates from your HR team</p></div>{requests.length === 0 ? <EmptyState title="No leave requests yet" description="Request time away when you need it." /> : <div className="divide-y">{requests.map((request) => <article key={request.id} className="grid gap-4 p-5 lg:grid-cols-[1fr_1.2fr_auto] lg:items-center"><div><div className="flex items-center gap-2"><h3 className="font-bold">{request.leave_type}</h3><Badge variant={request.status as BadgeVariant}>{request.status}</Badge></div><p className="mt-1 text-sm text-slate-500">{formatDate(request.start_date)} – {formatDate(request.end_date)} · {leaveDuration(request.start_date, request.end_date)} day{leaveDuration(request.start_date, request.end_date) === 1 ? "" : "s"}</p></div><div><p className="text-sm text-slate-700">{request.reason}</p>{request.admin_comment && <p className="mt-1 text-xs text-indigo-700">HR: {request.admin_comment}</p>}</div><p className="text-xs text-slate-400">Requested {formatDateTime(request.created_at, true)}</p></article>)}</div>}</Card><LeaveDialog open={open} onClose={() => setOpen(false)} />
  </DashboardLayout></ProtectedRoute>;
}

function LeaveMetric({ icon: Icon, value, label, tone }: { icon: typeof Clock3; value: number; label: string; tone: string }) { return <Card className="border-[#dcd8ce] p-5 shadow-none"><span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}><Icon size={18} /></span><p className="mt-5 text-3xl font-bold">{value}</p><p className="text-sm text-slate-500">{label}</p></Card>; }
