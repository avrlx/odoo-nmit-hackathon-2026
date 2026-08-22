"use client";

import { useState, type FormEvent } from "react";
import { EmptyState } from "@/components/common/EmptyState";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ProtectedRoute, useDayflow } from "@/components/providers/DayflowProvider";
import { Badge } from "@/components/ui/badge";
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
  return <ProtectedRoute role="admin"><DashboardLayout role="admin" title="Attendance" userName={currentUser.full_name}><Card className="mb-6 p-5 sm:p-6"><form onSubmit={filter} className="grid items-end gap-4 sm:grid-cols-[1fr_1fr_auto]"><Label>Employee<Select name="employee" defaultValue=""><option value="">All employees</option>{employees.map((employee) => <option key={employee.id} value={employee.id}>{employee.full_name}</option>)}</Select></Label><Label>Date<Input name="date" type="date" /></Label><button className="h-10 rounded-xl bg-purple-600 px-5 text-sm font-semibold text-white">Filter</button></form></Card><Card className="overflow-hidden">{records.length === 0 ? <EmptyState title="No attendance records" description="Try changing your filters." /> : <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="border-b bg-slate-50 text-xs uppercase text-slate-400"><tr><th className="px-6 py-3">Employee</th><th className="px-6 py-3">Date</th><th className="px-6 py-3">Check In</th><th className="px-6 py-3">Check Out</th><th className="px-6 py-3">Status</th></tr></thead><tbody className="divide-y">{records.map((record) => <tr key={record.id}><td className="px-6 py-4 font-semibold">{employeeMap.get(record.employee_id)?.full_name ?? "Unknown"}</td><td className="px-6 py-4">{formatDate(record.date)}</td><td className="px-6 py-4">{formatDateTime(record.check_in)}</td><td className="px-6 py-4">{formatDateTime(record.check_out)}</td><td className="px-6 py-4"><Badge variant={record.status === "present" ? "active" : "neutral"}>{record.status.replace("_", " ")}</Badge></td></tr>)}</tbody></table></div>}</Card></DashboardLayout></ProtectedRoute>;
}
