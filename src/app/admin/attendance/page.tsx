"use client";

import { useState, type FormEvent } from "react";
import { EmptyState } from "@/components/common/EmptyState";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ProtectedRoute, useDayflow } from "@/components/providers/DayflowProvider";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/FormControls";
import { formatDate, formatDateTime } from "@/lib/format";

export default function AdminAttendancePage() {
  const { currentUser, state } = useDayflow();
  const [filters, setFilters] = useState({ employee: "", date: "" });
  if (!currentUser) return <ProtectedRoute role="admin"><span /></ProtectedRoute>;
  const employees = state.users.filter((user) => user.role === "employee");
  const employeeMap = new Map(employees.map((employee) => [employee.id, employee]));
  const records = state.attendance.filter((record) => (!filters.employee || record.employee_id === filters.employee) && (!filters.date || record.date === filters.date)).sort((a, b) => b.date.localeCompare(a.date));
  function filter(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const data = new FormData(event.currentTarget); setFilters({ employee: String(data.get("employee")), date: String(data.get("date")) }); }
  return <ProtectedRoute role="admin"><DashboardLayout role="admin" title="Attendance" userName={currentUser.full_name}>
    <div className="mb-7"><h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Attendance overview</h1><p className="mt-2 text-sm text-slate-500">Review recorded workdays across the team.</p></div>
    <Card className="mb-5 border-[#dcd8ce] p-5 shadow-none"><form onSubmit={filter} className="grid items-end gap-4 sm:grid-cols-[1fr_1fr_auto]"><Label>Employee<Select name="employee" defaultValue=""><option value="">All employees</option>{employees.map((employee) => <option key={employee.id} value={employee.id}>{employee.full_name}</option>)}</Select></Label><Label>Date<Input name="date" type="date" /></Label><button className="h-10 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700">Apply filters</button></form></Card>
    {records.length === 0 ? <Card><EmptyState title="No attendance records" description="Try changing your filters." /></Card> : <div className="grid gap-3">{records.slice(0, 40).map((record) => { const employee = employeeMap.get(record.employee_id); return <Card key={record.id} className="border-[#dcd8ce] p-4 shadow-none"><div className="grid gap-4 sm:grid-cols-[1.2fr_0.8fr_0.7fr_0.7fr_auto] sm:items-center"><div className="flex items-center gap-3"><Avatar name={employee?.full_name ?? "Unknown"} url={employee?.avatar_url} /><div><p className="font-semibold">{employee?.full_name ?? "Unknown"}</p><p className="text-xs text-slate-400">{employee?.department}</p></div></div><p className="text-sm font-medium">{formatDate(record.date)}</p><Time label="Check in" value={formatDateTime(record.check_in)} /><Time label="Check out" value={formatDateTime(record.check_out)} /><Badge variant={(record.status === "present" ? "active" : record.status === "absent" ? "rejected" : record.status === "half_day" ? "pending" : "approved") as BadgeVariant}>{record.status.replace("_", " ")}</Badge></div></Card>; })}</div>}
  </DashboardLayout></ProtectedRoute>;
}

function Time({ label, value }: { label: string; value: string }) { return <div><p className="text-[10px] font-bold uppercase text-slate-400">{label}</p><p className="text-sm text-slate-600">{value}</p></div>; }
