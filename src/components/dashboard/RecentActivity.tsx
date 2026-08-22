import { CalendarPlus, Clock3, Inbox, type LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { formatDateTime } from "@/lib/format";
import type { Attendance, LeaveRequest } from "@/lib/types";

interface Activity {
  id: string;
  title: string;
  time: string;
  icon: LucideIcon;
  color: string;
}

export function RecentActivity({ attendance, leaves }: { attendance: Attendance[]; leaves: LeaveRequest[] }) {
  const activities: Activity[] = [
    ...leaves.slice(0, 3).map((leave) => ({ id: `leave-${leave.id}`, title: `${leave.leave_type} leave request ${leave.status}`, time: formatDateTime(leave.created_at, true), icon: CalendarPlus, color: "bg-amber-50 text-amber-600" })),
    ...attendance.slice(0, 3).map((entry) => ({ id: `attendance-${entry.id}`, title: `Checked in at ${formatDateTime(entry.check_in)}`, time: new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short" }).format(new Date(`${entry.date}T00:00:00`)), icon: Clock3, color: "bg-emerald-50 text-emerald-600" })),
  ].slice(0, 5);
  return (
    <Card className="p-5 sm:p-6">
      <div className="mb-5">
        <h2 className="font-bold text-slate-900">Recent Activity</h2>
        <p className="mt-1 text-sm text-slate-500">Your latest StaffGrid updates</p>
      </div>
      <div className="space-y-1">
        {activities.length === 0 && <div className="flex flex-col items-center py-8 text-center text-slate-400"><Inbox size={28} /><p className="mt-2 text-sm">No recent activity yet.</p></div>}
        {activities.map(({ id, title, time, icon: Icon, color }, index) => (
          <div key={id} className="relative flex gap-4 py-3">
            {index < activities.length - 1 && <span className="absolute left-5 top-12 h-8 w-px bg-slate-200" />}
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${color}`}>
              <Icon size={18} />
            </span>
            <div className="min-w-0 pt-0.5">
              <p className="truncate text-sm font-semibold text-slate-700">{title}</p>
              <p className="mt-1 text-xs text-slate-400">{time}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
