"use client";

import { BriefcaseBusiness, Building2, CalendarDays } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { ProtectedRoute, useDayflow } from "@/components/providers/DayflowProvider";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/format";

export default function ProfilePage() {
  const { currentUser } = useDayflow();
  if (!currentUser) return <ProtectedRoute role="employee"><span /></ProtectedRoute>;
  return <ProtectedRoute role="employee"><DashboardLayout role="employee" title="Profile" userName={currentUser.full_name}>
    <Card className="overflow-hidden border-[#dcd8ce] shadow-none"><div className="bg-[#202231] p-6 text-white sm:p-8"><div className="flex flex-wrap items-center gap-5"><Avatar name={currentUser.full_name} url={currentUser.avatar_url} className="h-20 w-20 border-4 border-white/10 text-xl" /><div className="min-w-0 flex-1"><p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-300">Employee identity</p><h1 className="mt-1 text-3xl font-bold">{currentUser.full_name}</h1><p className="mt-1 text-sm text-slate-300">{currentUser.designation} · {currentUser.employee_id}</p></div><span className="rounded-full bg-emerald-400/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">Active</span></div></div><div className="grid gap-px bg-slate-200 sm:grid-cols-3"><IdentityFact icon={Building2} label="Department" value={currentUser.department} /><IdentityFact icon={BriefcaseBusiness} label="Employment" value={currentUser.employment_type ?? "Full-time"} /><IdentityFact icon={CalendarDays} label="Joined" value={formatDate(currentUser.joining_date)} /></div></Card>
    <Card className="mt-5 border-[#dcd8ce] p-5 shadow-none sm:p-7"><div className="mb-6"><h2 className="text-lg font-bold">Personal details</h2><p className="text-sm text-slate-500">Only contact information and your profile image are editable.</p></div><ProfileForm profile={currentUser} /></Card>
  </DashboardLayout></ProtectedRoute>;
}

function IdentityFact({ icon: Icon, label, value }: { icon: typeof Building2; label: string; value: string }) { return <div className="flex items-center gap-3 bg-white p-5"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-50 text-slate-500"><Icon size={17} /></span><div><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</p><p className="mt-0.5 text-sm font-semibold text-slate-700">{value}</p></div></div>; }
