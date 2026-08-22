import { PayrollForm } from "@/components/admin/PayrollForm";
import { EmptyState } from "@/components/common/EmptyState";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { requireViewer } from "@/lib/auth";
import { formatCurrency, formatDate } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export default async function AdminPayrollPage() {
  const viewer = await requireViewer("admin");
  const supabase = await createClient();
  const [{ data: employees = [] }, { data: payroll = [] }] = await Promise.all([supabase.from("profiles").select("*").eq("role", "employee").order("full_name"), supabase.from("payroll").select("*").order("month", { ascending: false })]);
  const employeeMap = new Map((employees ?? []).map((employee) => [employee.id, employee]));
  return <DashboardLayout role="admin" title="Payroll" userName={viewer.full_name}><div className="grid gap-6"><Card className="p-5 sm:p-6"><div className="mb-6"><h2 className="font-bold text-slate-900">Create or update payroll</h2><p className="mt-1 text-sm text-slate-500">Existing employee/month records are updated automatically.</p></div><PayrollForm employees={employees ?? []} /></Card><Card className="overflow-hidden">{payroll?.length === 0 ? <EmptyState title="No payroll records" description="Create the first monthly payroll above." /> : <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm"><thead className="border-b bg-slate-50 text-xs uppercase text-slate-400"><tr><th className="px-6 py-3">Employee</th><th className="px-6 py-3">Month</th><th className="px-6 py-3">Basic</th><th className="px-6 py-3">Allowances</th><th className="px-6 py-3">Deductions</th><th className="px-6 py-3">Net</th><th className="px-6 py-3">Status</th></tr></thead><tbody className="divide-y divide-slate-100">{payroll?.map((record) => <tr key={record.id}><td className="px-6 py-4 font-semibold text-slate-700">{employeeMap.get(record.employee_id)?.full_name ?? "Unknown"}</td><td className="px-6 py-4 text-slate-600">{formatDate(record.month, { month: "long", year: "numeric" })}</td><td className="px-6 py-4 text-slate-600">{formatCurrency(record.basic_salary)}</td><td className="px-6 py-4 text-slate-600">{formatCurrency(record.allowances)}</td><td className="px-6 py-4 text-slate-600">{formatCurrency(record.deductions)}</td><td className="px-6 py-4 font-bold text-slate-900">{formatCurrency(record.net_salary)}</td><td className="px-6 py-4"><Badge variant={record.payment_status === "paid" ? "active" : "pending"}>{record.payment_status}</Badge></td></tr>)}</tbody></table></div>}</Card></div></DashboardLayout>;
}
