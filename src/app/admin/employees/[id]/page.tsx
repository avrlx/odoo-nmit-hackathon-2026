"use client";

import { useParams } from "next/navigation";
import { EmployeeEditForm } from "@/components/admin/EmployeeEditForm";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ProtectedRoute, useDayflow } from "@/components/providers/DayflowProvider";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/common/EmptyState";

export default function EmployeeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { currentUser, state } = useDayflow();
  if (!currentUser) return <ProtectedRoute role="admin"><span /></ProtectedRoute>;
  const employee = state.users.find((user) => user.id === id);
  return <ProtectedRoute role="admin"><DashboardLayout role="admin" title="Employee Details" userName={currentUser.full_name}><Card className="p-5 sm:p-6">{employee ? <><div className="mb-6"><h2 className="font-bold">Edit employee</h2><p className="text-sm text-slate-500">Update organization and contact information.</p></div><EmployeeEditForm employee={employee} /></> : <EmptyState title="Employee not found" description="This local record is no longer available." />}</Card></DashboardLayout></ProtectedRoute>;
}
