"use client";

import { PayrollForm } from "@/components/admin/PayrollForm";
import { EmptyState } from "@/components/common/EmptyState";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ProtectedRoute, useDayflow } from "@/components/providers/DayflowProvider";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/lib/format";

export default function AdminPayrollPage() {
  const { currentUser, state } = useDayflow();
  if (!currentUser) return <ProtectedRoute role="admin"><span /></ProtectedRoute>;
  const employees = state.users.filter((user) => user.role === "employee");
  const employeeMap = new Map(employees.map((employee) => [employee.id, employee]));
  const payroll = [...state.payroll].sort((a, b) => b.month.localeCompare(a.month));
  return <ProtectedRoute role="admin"><DashboardLayout role="admin" title="Payroll" userName={currentUser.full_name}>
    <div className="mb-7"><h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Payroll workspace</h1><p className="mt-2 text-sm text-slate-500">Publish accurate monthly pay without unnecessary complexity.</p></div>
    <Card className="border-[#dcd8ce] p-5 shadow-none sm:p-7"><div className="mb-6"><h2 className="text-lg font-bold">Create or update payroll</h2><p className="text-sm text-slate-500">Choosing an existing employee and month updates that payslip.</p></div><PayrollForm employees={employees} /></Card>
    <section className="mt-5"><h2 className="mb-3 text-lg font-bold">Published records</h2>{payroll.length === 0 ? <Card><EmptyState title="No payroll records" description="Create the first monthly payroll above." /></Card> : <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{payroll.map((record) => { const employee = employeeMap.get(record.employee_id); return <Card key={record.id} className="border-[#dcd8ce] p-5 shadow-none"><div className="flex items-center gap-3"><Avatar name={employee?.full_name ?? "Unknown"} url={employee?.avatar_url} /><div className="min-w-0 flex-1"><p className="truncate font-bold">{employee?.full_name ?? "Unknown"}</p><p className="text-xs text-slate-500">{formatDate(record.month, { month: "long", year: "numeric" })}</p></div><Badge variant={record.payment_status === "paid" ? "active" : "pending"}>{record.payment_status}</Badge></div><div className="mt-5 rounded-xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Net pay</p><p className="mt-1 text-2xl font-bold">{formatCurrency(record.net_salary)}</p></div><div className="mt-4 grid grid-cols-4 gap-2 text-xs"><PayDetail label="Basic" value={record.basic_salary} /><PayDetail label="HRA" value={record.hra} /><PayDetail label="Other" value={record.allowances} /><PayDetail label="Deductions" value={record.deductions} /></div></Card>; })}</div>}</section>
  </DashboardLayout></ProtectedRoute>;
}

function PayDetail({ label, value }: { label: string; value: number }) { return <div><p className="text-[10px] uppercase text-slate-400">{label}</p><p className="mt-1 font-semibold text-slate-700">{formatCurrency(value)}</p></div>; }
