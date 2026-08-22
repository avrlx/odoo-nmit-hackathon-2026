import { Banknote } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { requireViewer } from "@/lib/auth";
import { formatCurrency, formatDate } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export default async function PayrollPage() {
  const viewer = await requireViewer("employee");
  const supabase = await createClient();
  const { data: payroll = [] } = await supabase.from("payroll").select("*").eq("employee_id", viewer.id).order("month", { ascending: false });
  return <DashboardLayout role="employee" title="Payroll" userName={viewer.full_name}><Card className="overflow-hidden"><div className="flex items-center gap-3 p-5 sm:p-6"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-600"><Banknote size={21} /></span><div><h2 className="font-bold text-slate-900">Salary history</h2><p className="text-sm text-slate-500">Read-only monthly payroll statements</p></div></div>{payroll?.length === 0 ? <EmptyState title="No payroll records" description="Published salary records will appear here." /> : <div className="overflow-x-auto"><table className="w-full min-w-[820px] text-left text-sm"><thead className="border-y bg-slate-50 text-xs uppercase text-slate-400"><tr><th className="px-6 py-3">Month</th><th className="px-6 py-3">Basic</th><th className="px-6 py-3">Allowances</th><th className="px-6 py-3">Deductions</th><th className="px-6 py-3">Net Salary</th><th className="px-6 py-3">Status</th></tr></thead><tbody className="divide-y divide-slate-100">{payroll?.map((record) => <tr key={record.id}><td className="px-6 py-4 font-semibold text-slate-700">{formatDate(record.month, { month: "long", year: "numeric" })}</td><td className="px-6 py-4 text-slate-600">{formatCurrency(record.basic_salary)}</td><td className="px-6 py-4 text-slate-600">{formatCurrency(record.allowances)}</td><td className="px-6 py-4 text-slate-600">{formatCurrency(record.deductions)}</td><td className="px-6 py-4 font-bold text-slate-900">{formatCurrency(record.net_salary)}</td><td className="px-6 py-4"><Badge variant={record.payment_status === "paid" ? "active" : "pending"}>{record.payment_status}</Badge></td></tr>)}</tbody></table></div>}</Card></DashboardLayout>;
}
