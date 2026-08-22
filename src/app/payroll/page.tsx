"use client";

import { Banknote } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ProtectedRoute, useDayflow } from "@/components/providers/DayflowProvider";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/lib/format";

export default function PayrollPage() {
  const { currentUser, state } = useDayflow();
  if (!currentUser) return <ProtectedRoute role="employee"><span /></ProtectedRoute>;
  const payroll = state.payroll.filter((record) => record.employee_id === currentUser.id).sort((a, b) => b.month.localeCompare(a.month));
  return <ProtectedRoute role="employee"><DashboardLayout role="employee" title="Payroll" userName={currentUser.full_name}><Card className="overflow-hidden"><div className="flex items-center gap-3 p-5 sm:p-6"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-600"><Banknote size={21} /></span><div><h2 className="font-bold">Salary history</h2><p className="text-sm text-slate-500">Read-only monthly payroll statements</p></div></div>{payroll.length === 0 ? <EmptyState title="No payroll records" description="Published salary records will appear here." /> : <div className="overflow-x-auto"><table className="w-full min-w-[820px] text-left text-sm"><thead className="border-y bg-slate-50 text-xs uppercase text-slate-400"><tr><th className="px-6 py-3">Month</th><th className="px-6 py-3">Basic</th><th className="px-6 py-3">Allowances</th><th className="px-6 py-3">Deductions</th><th className="px-6 py-3">Net Salary</th><th className="px-6 py-3">Status</th></tr></thead><tbody className="divide-y">{payroll.map((record) => <tr key={record.id}><td className="px-6 py-4 font-semibold">{formatDate(record.month, { month: "long", year: "numeric" })}</td><td className="px-6 py-4">{formatCurrency(record.basic_salary)}</td><td className="px-6 py-4">{formatCurrency(record.allowances)}</td><td className="px-6 py-4">{formatCurrency(record.deductions)}</td><td className="px-6 py-4 font-bold">{formatCurrency(record.net_salary)}</td><td className="px-6 py-4"><Badge variant={record.payment_status === "paid" ? "active" : "pending"}>{record.payment_status}</Badge></td></tr>)}</tbody></table></div>}</Card></DashboardLayout></ProtectedRoute>;
}
