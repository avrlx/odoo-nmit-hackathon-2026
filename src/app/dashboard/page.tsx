import { CalendarCheck, CalendarClock, CalendarRange, Plane } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { MonthlyCalendar } from "@/components/dashboard/MonthlyCalendar";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { StatCard } from "@/components/dashboard/StatCard";
import { TodayStatus } from "@/components/dashboard/TodayStatus";
import { requireViewer } from "@/lib/auth";
import { startOfMonth, today } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export default async function EmployeeDashboardPage() {
  const viewer = await requireViewer("employee");
  const supabase = await createClient();
  const [{ data: attendance = [] }, { data: leaves = [] }] = await Promise.all([
    supabase.from("attendance").select("*").eq("employee_id", viewer.id).gte("date", startOfMonth()).order("date", { ascending: false }),
    supabase.from("leave_requests").select("*").eq("employee_id", viewer.id).order("created_at", { ascending: false }).limit(20),
  ]);
  const todayRecord = attendance?.find((record) => record.date === today()) ?? null;
  const presentDays = attendance?.filter((record) => record.status === "present").length ?? 0;
  const pending = leaves?.filter((leave) => leave.status === "pending").length ?? 0;
  const approvedDays = leaves?.filter((leave) => leave.status === "approved" && leave.leave_type !== "Unpaid").reduce((sum, leave) => sum + Math.floor((new Date(leave.end_date).getTime() - new Date(leave.start_date).getTime()) / 86400000) + 1, 0) ?? 0;
  const leaveBalance = Math.max(0, 20 - approvedDays);

  return (
    <DashboardLayout role="employee" title="Dashboard" userName={viewer.full_name}>
      <div className="mb-7"><p className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Welcome back, {viewer.full_name.split(" ")[0]}</p><p className="mt-2 text-sm text-slate-500">Here&apos;s what&apos;s happening with your workday today.</p></div>
      <section aria-label="Employee summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Attendance" value={presentDays} description="Present This Month" icon={CalendarCheck} tone="emerald" />
        <StatCard title="Leave Balance" value={leaveBalance} description="Days Left" icon={Plane} tone="purple" />
        <StatCard title="Pending Requests" value={pending} description="Requests" icon={CalendarClock} tone="amber" />
        <StatCard title="Approved Leaves" value={approvedDays} description="Days Used" icon={CalendarRange} tone="blue" />
      </section>
      <section className="mt-6 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]"><div className="grid gap-6"><TodayStatus attendance={todayRecord} /><RecentActivity attendance={attendance ?? []} leaves={leaves ?? []} /></div><MonthlyCalendar attendanceDates={(attendance ?? []).map((record) => record.date)} /></section>
    </DashboardLayout>
  );
}
