import { reviewLeaveAction } from "@/app/actions";
import { EmptyState } from "@/components/common/EmptyState";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/FormControls";
import { requireViewer } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export default async function AdminLeavePage() {
  const viewer = await requireViewer("admin");
  const supabase = await createClient();
  const [{ data: requests = [] }, { data: employees = [] }] = await Promise.all([supabase.from("leave_requests").select("*").order("created_at", { ascending: false }), supabase.from("profiles").select("*")]);
  const employeeMap = new Map((employees ?? []).map((employee) => [employee.id, employee]));
  return <DashboardLayout role="admin" title="Leave Requests" userName={viewer.full_name}><Card className="overflow-hidden">{requests?.length === 0 ? <EmptyState title="No leave requests" description="Employee requests will appear here." /> : <div className="overflow-x-auto"><table className="w-full min-w-[980px] text-left text-sm"><thead className="border-b bg-slate-50 text-xs uppercase text-slate-400"><tr><th className="px-6 py-3">Employee</th><th className="px-6 py-3">Leave</th><th className="px-6 py-3">Dates</th><th className="px-6 py-3">Reason</th><th className="px-6 py-3">Status / Action</th></tr></thead><tbody className="divide-y divide-slate-100">{requests?.map((request) => <tr key={request.id} className="align-top"><td className="px-6 py-4 font-semibold text-slate-700">{employeeMap.get(request.employee_id)?.full_name ?? "Unknown"}</td><td className="px-6 py-4 text-slate-600">{request.leave_type}</td><td className="px-6 py-4 whitespace-nowrap text-slate-600">{formatDate(request.start_date)} – {formatDate(request.end_date)}</td><td className="max-w-60 px-6 py-4 text-slate-600">{request.reason}</td><td className="px-6 py-4">{request.status === "pending" ? <form action={reviewLeaveAction} className="space-y-2"><input type="hidden" name="request_id" value={request.id} /><Input name="admin_comment" placeholder="Optional comment" className="mt-0 min-w-48" /><div className="flex gap-2"><button name="status" value="approved" className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">Approve</button><button name="status" value="rejected" className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700">Reject</button></div></form> : <div><Badge variant={request.status as BadgeVariant}>{request.status}</Badge>{request.admin_comment && <p className="mt-2 text-xs text-slate-500">{request.admin_comment}</p>}</div>}</td></tr>)}</tbody></table></div>}</Card></DashboardLayout>;
}
