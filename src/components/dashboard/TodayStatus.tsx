"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Clock3, LoaderCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatDateTime, formatMinutes } from "@/lib/format";
import { workingMinutes } from "@/lib/attendance";
import type { Attendance } from "@/lib/types";

export function TodayStatus({ attendance, onCheckIn, onCheckOut }: { attendance: Attendance | null; onCheckIn: () => Promise<string | null>; onCheckOut: () => Promise<string | null> }) {
  const [now, setNow] = useState(() => new Date());
  const [pending, setPending] = useState<"in" | "out" | null>(null);
  const checkedIn = Boolean(attendance?.check_in);
  const checkedOut = Boolean(attendance?.check_out);
  useEffect(() => {
    if (!checkedIn || checkedOut) return;
    const timer = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(timer);
  }, [checkedIn, checkedOut]);
  const minutes = workingMinutes(attendance, now);
  const progress = Math.min(100, (minutes / 480) * 100);

  async function updateAttendance(action: "in" | "out") {
    setPending(action);
    await (action === "in" ? onCheckIn() : onCheckOut());
    setPending(null);
  }

  return <Card className="relative overflow-hidden border-[#dcd8ce] bg-[#202231] p-5 text-white shadow-none sm:p-7">
    <div className="absolute right-0 top-0 h-40 w-40 rounded-bl-full bg-indigo-500/10" />
    <div className="relative">
      <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-300">Workday pulse</p><h2 className="mt-2 text-2xl font-bold tracking-tight">{checkedOut ? "Day complete" : checkedIn ? "You’re in flow" : "Ready when you are"}</h2></div><Badge className="bg-white/10 text-white ring-white/15"><span className={`mr-1.5 h-1.5 w-1.5 rounded-full ${checkedIn && !checkedOut ? "animate-pulse bg-emerald-400" : "bg-slate-400"}`} />{checkedOut ? "Checked out" : checkedIn ? "Working" : "Not started"}</Badge></div>
      <div className="mt-8 grid gap-6 sm:grid-cols-[1fr_auto] sm:items-end">
        <div><p className="text-sm text-slate-400">{checkedIn ? "Started at" : "Today’s attendance"}</p><p className="mt-1 text-4xl font-bold tracking-tight sm:text-5xl">{checkedIn ? formatDateTime(attendance?.check_in ?? null) : "—"}</p><div className="mt-5 flex items-center gap-3 text-sm"><Clock3 size={17} className="text-indigo-300" /><span className="text-slate-400">Working</span><strong>{formatMinutes(minutes)}</strong></div></div>
        {!checkedIn ? <Button disabled={pending !== null} onClick={() => void updateAttendance("in")} className="bg-white text-slate-900 hover:bg-indigo-50">{pending === "in" ? <LoaderCircle className="mr-2 animate-spin" size={16} /> : null}Check In <ArrowRight className="ml-2" size={16} /></Button> : !checkedOut ? <Button disabled={pending !== null} onClick={() => void updateAttendance("out")} className="bg-white text-slate-900 hover:bg-indigo-50">{pending === "out" ? <LoaderCircle className="mr-2 animate-spin" size={16} /> : null}Check Out</Button> : <Button disabled className="bg-white/10">Day Complete</Button>}
      </div>
      <div className="mt-8"><div className="mb-2 flex justify-between text-[11px] font-semibold text-slate-400"><span>Check in</span><span>8 hour day</span><span>Expected checkout</span></div><div className="relative h-2 rounded-full bg-white/10"><span className="absolute inset-y-0 left-0 rounded-full bg-indigo-400 transition-all" style={{ width: `${progress}%` }} /><span className="absolute left-0 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-[#202231] bg-emerald-400" /><span className="absolute right-0 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-[#202231] bg-white/30" /></div></div>
    </div>
  </Card>;
}
