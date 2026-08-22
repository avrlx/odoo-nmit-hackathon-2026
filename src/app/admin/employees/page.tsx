import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { EmployeesTable } from "@/components/admin/AdminTables";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default async function AdminEmployeesPage() {
  const viewer = await requireViewer("admin");
  const supabase = await createClient();
  const { data: employees = [] } = await supabase.from("profiles").select("*").order("full_name");
  return <DashboardLayout role="admin" title="Employees" userName={viewer.full_name}><EmployeesTable employees={employees ?? []} /></DashboardLayout>;
}
