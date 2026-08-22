"use client";

import { useState } from "react";
import { EmptyState } from "@/components/common/EmptyState";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ProtectedRoute, useDayflow } from "@/components/providers/DayflowProvider";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/FormControls";
import { formatDate } from "@/lib/format";

export default function AdminLeavePage() {
  const { currentUser, state, reviewLeave } = useDayflow();
  const [comments, setComments] = useState<Record<string, string>>({});
  if (!currentUser) return <ProtectedRoute role="admin"><span /></ProtectedRoute>;
  const employeeMap = new Map(state.users.map((employee) => [employee.id, employee]));
  const requests = [...state.leaveRequests].sort((a, b) => b.created_at.localeCompare(a.created_at));
  return <ProtectedRoute role="admin"><DashboardLayout role="admin" title="Leave Requests" userName={currentUser.full_name}><Card className="overflow-hidden">{requests.length === 0 ? <EmptyState title="No leave requests" description="Employee requests will appear here." /> : <div className="overflow-x-auto"><table className="w-full min-w-[980px] text-left text-sm"><thead className="border-b bg-slate-50 text-xs uppercase text-slate-400"><tr><th className="px-6 py-3">Employee</th><th className="px-6 py-3">Leave</th><th className="px-6 py-3">Dates</th><th className="px-6 py-3">Reason</th><th className="px-6 py-3">Status / Action</th></tr></thead><tbody className="divide-y">{requests.map((request) => <tr key={request.id} className="align-top"><td className="px-6 py-4 font-semibold">{employeeMap.get(request.employee_id)?.full_name ?? "Unknown"}</td><td className="px-6 py-4">{request.leave_type}</td><td className="px-6 py-4 whitespace-nowrap">{formatDate(request.start_date)} – {formatDate(request.end_date)}</td><td className="max-w-60 px-6 py-4">{request.reason}</td><td className="px-6 py-4">{request.status === "pending" ? <div className="space-y-2"><Input value={comments[request.id] ?? ""} onChange={(event) => setComments((current) => ({ ...current, [request.id]: event.target.value }))} placeholder="Optional comment" className="mt-0 min-w-48" /><div className="flex gap-2"><button onClick={() => reviewLeave(request.id, "approved", comments[request.id] ?? "")} className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">Approve</button><button onClick={() => reviewLeave(request.id, "rejected", comments[request.id] ?? "")} className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700">Reject</button></div></div> : <div><Badge variant={request.status as BadgeVariant}>{request.status}</Badge>{request.admin_comment && <p className="mt-2 text-xs text-slate-500">{request.admin_comment}</p>}</div>}</td></tr>)}</tbody></table></div>}</Card></DashboardLayout></ProtectedRoute>;
}
