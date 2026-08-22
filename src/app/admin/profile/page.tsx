"use client";

import Link from "next/link";
import {
  ArrowRight,
  Banknote,
  BriefcaseBusiness,
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import { AdminProfileForm } from "@/components/admin/AdminProfileForm";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/card";
import { ProtectedRoute, useDayflow } from "@/components/providers/DayflowProvider";
import { formatDate, today } from "@/lib/format";

const actions = [
  { label: "Manage People", href: "/admin/employees", icon: UsersRound },
  { label: "Review Leave", href: "/admin/leave", icon: CalendarDays },
  { label: "View Attendance", href: "/admin/attendance", icon: CalendarCheck2 },
  { label: "Manage Payroll", href: "/admin/payroll", icon: Banknote },
];

export default function AdminProfilePage() {
  const { currentUser, state } = useDayflow();

  if (!currentUser) return <ProtectedRoute role="admin"><span /></ProtectedRoute>;

  const employees = state.users.filter((user) => user.role === "employee");
  const presentToday = new Set(state.attendance.filter((record) => record.date === today() && record.status === "present").map((record) => record.employee_id)).size;
  const pendingLeaves = state.leaveRequests.filter((request) => request.status === "pending").length;
  const departments = new Set(employees.map((employee) => employee.department)).size;

  return (
    <ProtectedRoute role="admin">
      <DashboardLayout role="admin" title="My Profile" userName={currentUser.full_name}>
        <section className="overflow-hidden rounded-2xl border border-[#dcd8ce] bg-[#202231] text-white shadow-none">
          <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
            <Avatar name={currentUser.full_name} url={currentUser.avatar_url} className="h-24 w-24 border-4 border-white/10 text-2xl" />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-indigo-300"><ShieldCheck size={15} />Administrator profile</p>
              <h1 className="mt-2 truncate text-3xl font-bold tracking-tight sm:text-4xl">{currentUser.full_name}</h1>
              <p className="mt-1 text-sm text-slate-300">{currentUser.designation} · {currentUser.employee_id}</p>
              <p className="mt-2 text-sm text-slate-400">{currentUser.department} · Joined {formatDate(currentUser.joining_date)}</p>
            </div>
            <span className="inline-flex items-center gap-2 self-start rounded-full bg-emerald-400/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 sm:self-center"><CheckCircle2 size={14} />Active</span>
          </div>
          <div className="border-t border-white/10 px-6 py-4 sm:px-8"><p className="text-sm text-slate-300">Administrator access is enabled for the StaffGrid workspace.</p></div>
        </section>

        <section className="mt-5 grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
          <Card className="border-[#dcd8ce] p-5 shadow-none sm:p-7">
            <div className="mb-6 flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Personal</p><h2 className="mt-2 text-xl font-bold">Contact information</h2></div><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700"><Mail size={19} /></span></div>
            <div className="grid gap-4 sm:grid-cols-2"><InfoItem icon={Mail} label="Email" value={currentUser.email} /><InfoItem icon={Phone} label="Phone" value={currentUser.phone || "Not provided"} /><InfoItem icon={MapPin} label="Address" value={currentUser.address || "Not provided"} /><InfoItem icon={BriefcaseBusiness} label="Profile image" value={currentUser.avatar_url ? "Custom image" : "Initials fallback"} /></div>
          </Card>

          <Card className="border-[#dcd8ce] p-5 shadow-none sm:p-7">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Workspace summary</p>
            <h2 className="mt-2 text-xl font-bold">Today at a glance</h2>
            <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-6"><SummaryItem value={employees.length} label="Employees" /><SummaryItem value={presentToday} label="Present today" /><SummaryItem value={pendingLeaves} label="Pending requests" /><SummaryItem value={departments} label="Departments" /></div>
          </Card>
        </section>

        <section className="mt-5 grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
          <Card className="border-[#dcd8ce] p-5 shadow-none sm:p-7">
            <div className="mb-6"><p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Work and account</p><h2 className="mt-2 text-xl font-bold">Staff record</h2></div>
            <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2"><InfoItem icon={UsersRound} label="Admin / Employee ID" value={currentUser.employee_id} /><InfoItem icon={BriefcaseBusiness} label="Designation" value={currentUser.designation} /><InfoItem icon={ShieldCheck} label="Role" value="Administrator" /><InfoItem icon={BriefcaseBusiness} label="Employment type" value={currentUser.employment_type ?? "Full-time"} /><InfoItem icon={CalendarDays} label="Joining date" value={formatDate(currentUser.joining_date)} /><InfoItem icon={CheckCircle2} label="Account status" value={currentUser.employment_status ?? "Active"} /></div>
          </Card>

          <Card className="border-[#dcd8ce] p-5 shadow-none sm:p-7"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Quick actions</p><h2 className="mt-2 text-xl font-bold">Keep work moving</h2></div><ArrowRight size={20} className="text-slate-300" /></div><div className="mt-5 grid gap-2">{actions.map(({ label, href, icon: Icon }) => <Link key={href} href={href} className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50/50 hover:text-indigo-700"><span className="flex items-center gap-3"><Icon size={18} className="text-indigo-600" />{label}</span><ArrowRight size={16} className="text-slate-300" /></Link>)}</div></Card>
        </section>

        <section className="mt-5"><Card className="border-[#dcd8ce] p-5 shadow-none sm:p-7"><div className="mb-6 flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">Edit profile</p><h2 className="mt-2 text-xl font-bold">Update your details</h2><p className="mt-1 text-sm text-slate-500">Your role and internal ID stay protected.</p></div><ShieldCheck size={21} className="text-indigo-600" /></div><AdminProfileForm key={`${currentUser.full_name}-${currentUser.phone}-${currentUser.address}-${currentUser.avatar_url}`} profile={currentUser} /></Card></section>
      </DashboardLayout>
    </ProtectedRoute>
  );
}

function InfoItem({ icon: Icon, label, value }: { icon: typeof Mail; label: string; value: string }) {
  return <div className="flex min-w-0 items-start gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-500"><Icon size={16} /></span><div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">{label}</p><p className="mt-1 break-words text-sm font-semibold text-slate-700">{value}</p></div></div>;
}

function SummaryItem({ value, label }: { value: number; label: string }) {
  return <div><p className="text-3xl font-bold text-slate-900">{value}</p><p className="mt-1 text-xs font-medium text-slate-500">{label}</p></div>;
}
