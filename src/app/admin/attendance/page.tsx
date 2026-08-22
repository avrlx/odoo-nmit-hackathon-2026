import { EmptyState } from "@/components/common/EmptyState";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/FormControls";
import { requireViewer } from "@/lib/auth";
import { formatDate, formatDateTime } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export default async function AdminAttendancePage({ searchParams }: { searchParams: Promise<{ employee?: string; date?: string }> }) {
  const viewer = await requireViewer("admin");
  const params = await searchParams;
  const supabase = await createClient();
  const { data: employees = [] } = await supabase.from("profiles").select("*").eq("role", "employee").order("full_name");
  let query = supabase.from("attendance").select("*").order("date", { ascending: false }).limit(200);
  if (params.employee) query = query.eq("employee_id", params.employee);
  if (params.date) query = query.eq("date", params.date);
  const { data: records = [] } = await query;
  const employeeMap = new Map((employees ?? []).map((employee) => [employee.id, employee]));
  return <DashboardLayout role="admin" title="Attendance" userName={viewer.full_name}><Card className="mb-6 p-5 sm:p-6"><form className="grid items-end gap-4 sm:grid-cols-[1fr_1fr_auto]"><Label>Employee<Select name="employee" defaultValue={params.employee ?? ""}><option value="">All employees</option>{employees?.map((employee) => <option key={employee.id} value={employee.id}>{employee.full_name}</option>)}</Select></Label><Label>Date<Input name="date" type="date" defaultValue={params.date ?? ""} /></Label><button className="h-10 rounded-xl bg-purple-600 px-5 text-sm font-semibold text-white">Filter</button></form></Card><Card className="overflow-hidden">{records?.length === 0 ? <EmptyState title="No attendance records" description="Try changing your filters." /> : <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="border-b bg-slate-50 text-xs uppercase text-slate-400"><tr><th className="px-6 py-3">Employee</th><th className="px-6 py-3">Date</th><th className="px-6 py-3">Check In</th><th className="px-6 py-3">Check Out</th><th className="px-6 py-3">Status</th></tr></thead><tbody className="divide-y divide-slate-100">{records?.map((record) => <tr key={record.id}><td className="px-6 py-4 font-semibold text-slate-700">{employeeMap.get(record.employee_id)?.full_name ?? "Unknown"}</td><td className="px-6 py-4 text-slate-600">{formatDate(record.date)}</td><td className="px-6 py-4 text-slate-600">{formatDateTime(record.check_in)}</td><td className="px-6 py-4 text-slate-600">{formatDateTime(record.check_out)}</td><td className="px-6 py-4"><Badge variant={record.status === "present" ? "active" : "neutral"}>{record.status.replace("_", " ")}</Badge></td></tr>)}</tbody></table></div>}</Card></DashboardLayout>;
}
