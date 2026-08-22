import { CalendarPlus } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { LeaveForm } from "@/components/leave/LeaveForm";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { requireViewer } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export default async function LeavePage() {
  const viewer = await requireViewer("employee");
  const supabase = await createClient();
  const { data: requests = [] } = await supabase.from("leave_requests").select("*").eq("employee_id", viewer.id).order("created_at", { ascending: false });
  return (
    <DashboardLayout role="employee" title="Leave Requests" userName={viewer.full_name}>
      <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <Card className="p-5 sm:p-6"><div className="mb-6 flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-600"><CalendarPlus size={21} /></span><div><h2 className="font-bold text-slate-900">Apply for leave</h2><p className="text-sm text-slate-500">Submit a new request</p></div></div><LeaveForm /></Card>
        <Card className="overflow-hidden"><div className="p-5 sm:p-6"><h2 className="font-bold text-slate-900">Request history</h2><p className="mt-1 text-sm text-slate-500">Track all your leave applications</p></div>{requests?.length === 0 ? <EmptyState title="No leave requests" description="Submitted requests will appear here." /> : <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead className="border-y bg-slate-50 text-xs uppercase text-slate-400"><tr><th className="px-6 py-3">Type</th><th className="px-6 py-3">Dates</th><th className="px-6 py-3">Status</th><th className="px-6 py-3">Comment</th></tr></thead><tbody className="divide-y divide-slate-100">{requests?.map((request) => <tr key={request.id}><td className="px-6 py-4 font-semibold text-slate-700">{request.leave_type}</td><td className="px-6 py-4 whitespace-nowrap text-slate-600">{formatDate(request.start_date)} – {formatDate(request.end_date)}</td><td className="px-6 py-4"><Badge variant={request.status as BadgeVariant}>{request.status}</Badge></td><td className="px-6 py-4 text-slate-500">{request.admin_comment ?? "—"}</td></tr>)}</tbody></table></div>}</Card>
      </div>
    </DashboardLayout>
  );
}
