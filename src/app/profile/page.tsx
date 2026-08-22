"use client";

import { UserRound } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { ProtectedRoute, useDayflow } from "@/components/providers/DayflowProvider";
import { Card } from "@/components/ui/card";

export default function ProfilePage() {
  const { currentUser } = useDayflow();
  if (!currentUser) return <ProtectedRoute role="employee"><span /></ProtectedRoute>;
  return <ProtectedRoute role="employee"><DashboardLayout role="employee" title="Profile" userName={currentUser.full_name}><Card className="overflow-hidden"><div className="border-b p-5 sm:p-6"><div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-600"><UserRound size={21} /></span><div><h2 className="font-bold text-slate-900">Personal information</h2><p className="text-sm text-slate-500">You can update your contact details and avatar.</p></div></div></div><div className="p-5 sm:p-6"><ProfileForm profile={currentUser} /></div></Card></DashboardLayout></ProtectedRoute>;
}
