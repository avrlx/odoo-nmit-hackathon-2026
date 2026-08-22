import { Clock3 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { checkInAction, checkOutAction } from "@/app/actions";
import { formatDateTime } from "@/lib/format";
import type { Attendance } from "@/lib/supabase/types";

export function TodayStatus({ attendance }: { attendance: Attendance | null }) {
  const checkedIn = Boolean(attendance?.check_in);
  const checkedOut = Boolean(attendance?.check_out);
  const dayLabel = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "2-digit", month: "long" }).format(new Date());
  return (
    <Card className="relative overflow-hidden p-5 sm:p-6">
      <span className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-purple-50" />
      <div className="relative">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-bold text-slate-900">Today&apos;s Status</h2>
            <p className="mt-1 text-sm text-slate-500">{dayLabel}</p>
          </div>
          <Badge variant={checkedIn ? "active" : "neutral"}><span className={`mr-1.5 h-1.5 w-1.5 rounded-full ${checkedIn ? "bg-emerald-500" : "bg-slate-400"}`} />{checkedOut ? "Checked Out" : checkedIn ? "Checked In" : "Not Checked In"}</Badge>
        </div>
        <div className="mt-8 flex items-end justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Clock3 size={14} /> Check-in time
            </div>
            <p className="text-3xl font-bold tracking-tight text-slate-900">{formatDateTime(attendance?.check_in ?? null)}</p>
          </div>
          {!checkedIn ? <form action={checkInAction}><Button type="submit">Check In</Button></form> : !checkedOut ? <form action={checkOutAction}><Button type="submit">Check Out</Button></form> : <Button disabled>Day Complete</Button>}
        </div>
      </div>
    </Card>
  );
}
