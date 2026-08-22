"use client";

import { Building2, CalendarCheck2, CalendarClock, UsersRound } from "lucide-react";
import { LeaveRequestsTable, EmployeesTable } from "@/components/admin/AdminTables";
import { StatCard } from "@/components/dashboard/StatCard";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ProtectedRoute, useDayflow } from "@/components/providers/DayflowProvider";
import { today } from "@/lib/format";

export default function AdminDashboardPage() {
  const { currentUser, state } = useDayflow();
  if (!currentUser) return <ProtectedRoute role="admin"><span /></ProtectedRoute>;
  const employees = state.users.filter((user) => user.role === "employee");
  const presentCount = state.attendance.filter((record) => record.date === today() && record.status === "present").length;
  const onLeave = state.leaveRequests.filter((leave) => leave.status === "approved" && leave.start_date <= today() && leave.end_date >= today()).length;
  const pending = state.leaveRequests.filter((leave) => leave.status === "pending");
  const employeeMap = new Map(employees.map((employee) => [employee.id, employee]));
  const recentLeaves = [...state.leaveRequests].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 5).map((leave) => ({ ...leave, employee: employeeMap.get(leave.employee_id) }));
  return <ProtectedRoute role="admin"><DashboardLayout role="admin" title="Admin Dashboard" userName={currentUser.full_name}><div className="mb-7"><p className="text-2xl font-bold sm:text-3xl">Good morning, {currentUser.full_name.split(" ")[0]}</p><p className="mt-2 text-sm text-slate-500">A clear view of your people and operations today.</p></div><section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard title="Total Employees" value={employees.length} icon={UsersRound} tone="purple" /><StatCard title="Present Today" value={presentCount} icon={CalendarCheck2} tone="emerald" /><StatCard title="Absent / On Leave" value={`${Math.max(0, employees.length - presentCount - onLeave)} / ${onLeave}`} icon={Building2} tone="blue" /><StatCard title="Pending Leaves" value={pending.length} icon={CalendarClock} tone="amber" /></section><section className="mt-6 grid gap-6"><LeaveRequestsTable requests={recentLeaves} /><EmployeesTable employees={employees.slice(0, 5)} /></section></DashboardLayout></ProtectedRoute>;
}
