"use client";

import { useState } from "react";
import { CalendarClock, Check, X } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ProtectedRoute, useDayflow } from "@/components/providers/DayflowProvider";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/FormControls";
import { formatDate } from "@/lib/format";
import { leaveDuration } from "@/lib/leave";

export default function AdminLeavePage() {
  const { currentUser, state, reviewLeave } = useDayflow();
  const [comments, setComments] = useState<Record<string, string>>({});
  const [filter, setFilter] = useState("all");
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  if (!currentUser) return <ProtectedRoute role="admin"><span /></ProtectedRoute>;
  const employeeMap = new Map(state.users.map((employee) => [employee.id, employee]));
  const requests = [...state.leaveRequests].filter((request) => filter === "all" || request.status === filter).sort((a, b) => (a.status === "pending" ? -1 : 1) - (b.status === "pending" ? -1 : 1) || b.created_at.localeCompare(a.created_at));
  const pendingCount = state.leaveRequests.filter((request) => request.status === "pending").length;
  async function review(id: string, status: "approved" | "rejected") {
    setReviewingId(id);
    await reviewLeave(id, status, comments[id] ?? "");
    setReviewingId(null);
  }
  return <ProtectedRoute role="admin"><DashboardLayout role="admin" title="Leave" userName={currentUser.full_name}>
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Leave approval queue</h1><p className="mt-2 text-sm text-slate-500">Review time-away requests with the context you need.</p></div><div className="flex items-center gap-3"><span className="flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-800"><CalendarClock size={17} />{pendingCount} pending</span><Select aria-label="Filter leave status" value={filter} onChange={(event) => setFilter(event.target.value)} className="mt-0 w-36"><option value="all">All requests</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option></Select></div></div>
      {requests.length === 0 ? <Card><EmptyState title="No leave requests" description="There are no requests in this view." /></Card> : <div className="grid gap-4">{requests.map((request) => { const employee = employeeMap.get(request.employee_id); const isReviewing = reviewingId === request.id; return <Card key={request.id} className="border-[#dcd8ce] p-5 shadow-none"><div className="grid gap-5 lg:grid-cols-[0.75fr_1fr_0.9fr] lg:items-center"><div className="flex items-center gap-3"><Avatar name={employee?.full_name ?? "Unknown"} url={employee?.avatar_url} /><div><h2 className="font-bold">{employee?.full_name ?? "Unknown employee"}</h2><p className="text-xs text-slate-500">{employee?.department} · {employee?.employee_id}</p></div></div><div><div className="flex flex-wrap items-center gap-2"><p className="font-semibold">{request.leave_type} Leave</p><Badge variant={request.status as BadgeVariant}>{request.status}</Badge></div><p className="mt-1 text-sm text-slate-500">{formatDate(request.start_date)} – {formatDate(request.end_date)} · {leaveDuration(request.start_date, request.end_date)} days</p><p className="mt-2 text-sm text-slate-700">{request.reason}</p></div><div>{request.status === "pending" ? <div className="space-y-2"><Input disabled={reviewingId !== null} value={comments[request.id] ?? ""} onChange={(event) => setComments((current) => ({ ...current, [request.id]: event.target.value }))} placeholder="Optional HR comment" className="mt-0" /><div className="grid grid-cols-2 gap-2"><button disabled={reviewingId !== null} onClick={() => void review(request.id, "approved")} className="flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-50 text-sm font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"><Check size={16} />{isReviewing ? "Saving…" : "Approve"}</button><button disabled={reviewingId !== null} onClick={() => void review(request.id, "rejected")} className="flex h-10 items-center justify-center gap-2 rounded-xl bg-rose-50 text-sm font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"><X size={16} />{isReviewing ? "Saving…" : "Reject"}</button></div></div> : <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-500">{request.admin_comment || "No admin comment added."}</div>}</div></div></Card>; })}</div>}
  </DashboardLayout></ProtectedRoute>;
}
