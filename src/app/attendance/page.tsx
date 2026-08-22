import { CalendarCheck, Clock3 } from "lucide-react";
import { checkInAction, checkOutAction } from "@/app/actions";
import { EmptyState } from "@/components/common/EmptyState";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireViewer } from "@/lib/auth";
import { formatDate, formatDateTime, today } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export default async function AttendancePage({ searchParams }: { searchParams: Promise<{ error?: string; success?: string }> }) {
  const viewer = await requireViewer("employee");
  const supabase = await createClient();
  const { data: records = [] } = await supabase.from("attendance").select("*").eq("employee_id", viewer.id).order("date", { ascending: false });
  const current = records?.find((record) => record.date === today());
  const params = await searchParams;
  return (
    <DashboardLayout role="employee" title="Attendance" userName={viewer.full_name}>
      {(params.error || params.success) && <p className={`mb-5 rounded-xl px-4 py-3 text-sm ${params.error ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`}>{params.error ?? params.success}</p>}
      <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <Card className="p-5 sm:p-6"><div className="flex items-start justify-between"><div><p className="text-sm font-medium text-slate-500">Today</p><p className="mt-2 text-xl font-bold text-slate-900">{formatDate(today())}</p></div><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-600"><Clock3 size={21} /></span></div><div className="mt-7 grid grid-cols-2 gap-4"><div className="rounded-xl bg-slate-50 p-4"><p className="text-xs font-semibold uppercase text-slate-400">Check in</p><p className="mt-2 font-bold text-slate-800">{formatDateTime(current?.check_in ?? null)}</p></div><div className="rounded-xl bg-slate-50 p-4"><p className="text-xs font-semibold uppercase text-slate-400">Check out</p><p className="mt-2 font-bold text-slate-800">{formatDateTime(current?.check_out ?? null)}</p></div></div><div className="mt-5">{!current ? <form action={checkInAction}><Button type="submit" className="w-full">Check In</Button></form> : !current.check_out ? <form action={checkOutAction}><Button type="submit" className="w-full">Check Out</Button></form> : <Button disabled className="w-full">Workday Complete</Button>}</div></Card>
        <Card className="overflow-hidden"><div className="flex items-center gap-3 p-5 sm:p-6"><CalendarCheck className="text-purple-600" size={20} /><div><h2 className="font-bold text-slate-900">Attendance history</h2><p className="text-sm text-slate-500">Your weekly and monthly records</p></div></div>{records?.length === 0 ? <EmptyState title="No attendance yet" description="Your first check-in will appear here." /> : <div className="overflow-x-auto"><table className="w-full min-w-[580px] text-left text-sm"><thead className="border-y bg-slate-50 text-xs uppercase text-slate-400"><tr><th className="px-6 py-3">Date</th><th className="px-6 py-3">Check In</th><th className="px-6 py-3">Check Out</th><th className="px-6 py-3">Status</th></tr></thead><tbody className="divide-y divide-slate-100">{records?.map((record) => <tr key={record.id}><td className="px-6 py-4 font-semibold text-slate-700">{formatDate(record.date)}</td><td className="px-6 py-4 text-slate-600">{formatDateTime(record.check_in)}</td><td className="px-6 py-4 text-slate-600">{formatDateTime(record.check_out)}</td><td className="px-6 py-4"><Badge variant={record.status === "present" ? "active" : "neutral"}>{record.status.replace("_", " ")}</Badge></td></tr>)}</tbody></table></div>}</Card>
      </div>
    </DashboardLayout>
  );
}
