"use client";

import { Banknote, CheckCircle2, Minus, Plus } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ProtectedRoute, useDayflow } from "@/components/providers/DayflowProvider";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/lib/format";

export default function PayrollPage() {
  const { currentUser, state } = useDayflow();
  if (!currentUser) return <ProtectedRoute role="employee"><span /></ProtectedRoute>;
  const records = state.payroll.filter((record) => record.employee_id === currentUser.id).sort((a, b) => b.month.localeCompare(a.month));
  const latest = records[0];
  return <ProtectedRoute role="employee"><DashboardLayout role="employee" title="Payroll" userName={currentUser.full_name}>
    <div className="mb-7"><h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Your pay, explained simply</h1><p className="mt-2 text-sm text-slate-500">A clear monthly view of earnings and deductions.</p></div>
    {!latest ? <Card><EmptyState title="No payroll record available" description="Published salary records will appear here." /></Card> : <><Card className="overflow-hidden border-[#dcd8ce] shadow-none"><div className="grid lg:grid-cols-[0.85fr_1.15fr]"><div className="bg-[#202231] p-6 text-white sm:p-8"><div className="flex items-center justify-between"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10"><Banknote size={21} /></span><Badge variant={latest.payment_status === "paid" ? "active" : "pending"}>{latest.payment_status}</Badge></div><p className="mt-8 text-sm text-slate-400">Net pay · {formatDate(latest.month, { month: "long", year: "numeric" })}</p><p className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">{formatCurrency(latest.net_salary)}</p><p className="mt-5 flex items-center gap-2 text-xs text-slate-400"><CheckCircle2 size={15} className="text-emerald-400" />Calculated from your current salary components</p></div><div className="p-6 sm:p-8"><p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Payslip breakdown</p><div className="mt-5 space-y-4"><PayLine icon={Plus} label="Basic salary" value={latest.basic_salary} /><PayLine icon={Plus} label="HRA" value={latest.hra} tone="text-emerald-700" /><PayLine icon={Plus} label="Other allowances" value={latest.allowances} tone="text-emerald-700" /><PayLine icon={Minus} label="Deductions" value={latest.deductions} tone="text-rose-700" /><div className="border-t pt-4"><PayLine icon={Banknote} label="Net pay" value={latest.net_salary} strong /></div></div></div></div></Card><section className="mt-5"><h2 className="mb-3 text-lg font-bold">Previous payslips</h2><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{records.slice(1).map((record) => <Card key={record.id} className="border-[#dcd8ce] p-5 shadow-none"><div className="flex items-start justify-between"><div><p className="font-bold">{formatDate(record.month, { month: "long", year: "numeric" })}</p><p className="mt-1 text-xs text-slate-500">Net salary</p></div><Badge variant={record.payment_status === "paid" ? "active" : "pending"}>{record.payment_status}</Badge></div><p className="mt-5 text-2xl font-bold">{formatCurrency(record.net_salary)}</p><p className="mt-2 text-xs text-slate-400">Basic {formatCurrency(record.basic_salary)} · Deductions {formatCurrency(record.deductions)}</p></Card>)}</div></section></>}
  </DashboardLayout></ProtectedRoute>;
}

function PayLine({ icon: Icon, label, value, tone = "text-slate-700", strong = false }: { icon: typeof Plus; label: string; value: number; tone?: string; strong?: boolean }) { return <div className="flex items-center justify-between gap-4"><span className="flex items-center gap-3 text-sm text-slate-500"><Icon size={16} />{label}</span><span className={`${strong ? "text-lg font-bold" : "text-sm font-semibold"} ${tone}`}>{formatCurrency(value)}</span></div>; }
