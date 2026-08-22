import { Building2, CalendarCheck2, CalendarClock, UsersRound } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { LeaveRequestsTable, EmployeesTable } from "@/components/admin/AdminTables";
import { StatCard } from "@/components/dashboard/StatCard";
import { requireViewer } from "@/lib/auth";
import { today } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export default async function AdminDashboardPage() {
  const viewer = await requireViewer("admin");
  const supabase = await createClient();
  const [{ data: employees = [] }, { data: present = [] }, { data: leaves = [] }] = await Promise.all([
    supabase.from("profiles").select("*").eq("role", "employee").order("full_name"),
    supabase.from("attendance").select("employee_id,status").eq("date", today()),
    supabase.from("leave_requests").select("*").order("created_at", { ascending: false }),
  ]);
  const pending = leaves?.filter((leave) => leave.status === "pending") ?? [];
  const onLeave = leaves?.filter((leave) => leave.status === "approved" && leave.start_date <= today() && leave.end_date >= today()).length ?? 0;
  const presentCount = present?.filter((record) => record.status === "present").length ?? 0;
  const absent = Math.max(0, (employees?.length ?? 0) - presentCount - onLeave);
  const employeeMap = new Map((employees ?? []).map((employee) => [employee.id, employee]));
  const recentLeaves = (leaves ?? []).slice(0, 5).map((leave) => ({ ...leave, employee: employeeMap.get(leave.employee_id) }));
  return <DashboardLayout role="admin" title="Admin Dashboard" userName={viewer.full_name}><div className="mb-7"><p className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Good morning, {viewer.full_name.split(" ")[0]}</p><p className="mt-2 text-sm text-slate-500">A clear view of your people and operations today.</p></div><section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><StatCard title="Total Employees" value={employees?.length ?? 0} icon={UsersRound} tone="purple" /><StatCard title="Present Today" value={presentCount} icon={CalendarCheck2} tone="emerald" /><StatCard title="Absent / On Leave" value={`${absent} / ${onLeave}`} icon={Building2} tone="blue" /><StatCard title="Pending Leaves" value={pending.length} icon={CalendarClock} tone="amber" /></section><section className="mt-6 grid gap-6"><LeaveRequestsTable requests={recentLeaves} /><EmployeesTable employees={(employees ?? []).slice(0, 5)} /></section></DashboardLayout>;
}
