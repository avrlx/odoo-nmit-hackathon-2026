"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Plus, Search, UsersRound } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ProtectedRoute, useDayflow } from "@/components/providers/DayflowProvider";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/FormControls";

export default function AdminEmployeesPage() {
  const { currentUser, state } = useDayflow();
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  if (!currentUser) return <ProtectedRoute role="admin"><span /></ProtectedRoute>;
  const employees = state.users.filter((user) => user.role === "employee");
  const departments = [...new Set(employees.map((employee) => employee.department))].sort();
  const filtered = employees.filter((employee) => (!department || employee.department === department) && (!search || `${employee.full_name} ${employee.employee_id} ${employee.designation}`.toLowerCase().includes(search.toLowerCase())));
  return <ProtectedRoute role="admin"><DashboardLayout role="admin" title="People" userName={currentUser.full_name}>
    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><h1 className="text-3xl font-bold tracking-tight sm:text-4xl">People directory</h1><p className="mt-2 text-sm text-slate-500">Find employees and keep organization details current.</p></div><Link href="/admin/employees/new" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-bold text-white hover:bg-indigo-700"><Plus size={17} />New employee</Link></div>
    <Card className="mb-5 border-[#dcd8ce] p-4 shadow-none"><div className="grid gap-4 sm:grid-cols-[1fr_240px]"><Label><span className="flex items-center gap-2"><Search size={15} />Search people</span><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name, employee ID or designation" /></Label><Label>Department<Select value={department} onChange={(event) => setDepartment(event.target.value)}><option value="">All departments</option>{departments.map((item) => <option key={item}>{item}</option>)}</Select></Label></div></Card>
    {filtered.length === 0 ? <Card><EmptyState title="No employees match" description="Try a different name or department." /></Card> : <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{filtered.map((employee) => <Link key={employee.id} href={`/admin/employees/${employee.id}`} className="group"><Card className="h-full border-[#dcd8ce] p-5 shadow-none transition hover:-translate-y-0.5 hover:border-indigo-300"><div className="flex items-start justify-between"><Avatar name={employee.full_name} url={employee.avatar_url} className="h-12 w-12" /><Badge variant="active">{employee.employment_status ?? "Active"}</Badge></div><h2 className="mt-5 text-lg font-bold group-hover:text-indigo-700">{employee.full_name}</h2><p className="mt-1 text-sm text-slate-500">{employee.designation}</p><div className="mt-5 flex items-end justify-between border-t pt-4"><div><p className="text-xs font-semibold text-slate-700">{employee.department}</p><p className="text-[11px] text-slate-400">{employee.employee_id} · {employee.employment_type ?? "Full-time"}</p></div><ArrowRight size={18} className="text-slate-300 group-hover:text-indigo-600" /></div></Card></Link>)}</div>}
    <p className="mt-5 flex items-center gap-2 text-xs text-slate-400"><UsersRound size={14} />Showing {filtered.length} of {employees.length} employees</p>
  </DashboardLayout></ProtectedRoute>;
}
