import { UserRound } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { Card } from "@/components/ui/card";
import { requireViewer } from "@/lib/auth";

export default async function ProfilePage() {
  const viewer = await requireViewer("employee");
  return (
    <DashboardLayout role="employee" title="Profile" userName={viewer.full_name}>
      <Card className="overflow-hidden">
        <div className="border-b border-slate-100 p-5 sm:p-6"><div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-600"><UserRound size={21} /></span><div><h2 className="font-bold text-slate-900">Personal information</h2><p className="mt-1 text-sm text-slate-500">You can update your contact details and avatar.</p></div></div></div>
        <div className="p-5 sm:p-6"><ProfileForm profile={viewer} /></div>
      </Card>
    </DashboardLayout>
  );
}
