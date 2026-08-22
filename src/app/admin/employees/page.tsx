"use client";

import { EmployeesTable } from "@/components/admin/AdminTables";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ProtectedRoute, useDayflow } from "@/components/providers/DayflowProvider";

export default function AdminEmployeesPage() {
  const { currentUser, state } = useDayflow();
  if (!currentUser) return <ProtectedRoute role="admin"><span /></ProtectedRoute>;
  return <ProtectedRoute role="admin"><DashboardLayout role="admin" title="Employees" userName={currentUser.full_name}><EmployeesTable employees={state.users.filter((user) => user.role === "employee")} /></DashboardLayout></ProtectedRoute>;
}
