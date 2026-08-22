import { notFound } from "next/navigation";
import { EmployeeEditForm } from "@/components/admin/EmployeeEditForm";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card } from "@/components/ui/card";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export default async function EmployeeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const viewer = await requireViewer("admin");
  const { id } = await params;
  const supabase = await createClient();
  const { data: employee } = await supabase.from("profiles").select("*").eq("id", id).single();
  if (!employee) notFound();
  return <DashboardLayout role="admin" title="Employee Details" userName={viewer.full_name}><Card className="p-5 sm:p-6"><div className="mb-6"><h2 className="font-bold text-slate-900">Edit employee</h2><p className="mt-1 text-sm text-slate-500">Update organization and contact information.</p></div><EmployeeEditForm employee={employee} /></Card></DashboardLayout>;
}
