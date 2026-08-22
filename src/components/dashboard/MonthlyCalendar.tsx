"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Attendance } from "@/lib/types";

const weekdays = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const tones = { present: "bg-emerald-100 text-emerald-800", leave: "bg-blue-100 text-blue-800", half_day: "bg-amber-100 text-amber-800", absent: "bg-rose-100 text-rose-800" };

export function MonthlyCalendar({ records }: { records: Attendance[] }) {
  const [cursor, setCursor] = useState(() => new Date());
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days = Array.from({ length: 42 }, (_, index) => index - firstWeekday + 1);
  const monthLabel = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" }).format(cursor);
  const recordMap = new Map(records.filter((record) => { const date = new Date(`${record.date}T00:00:00`); return date.getFullYear() === year && date.getMonth() === month; }).map((record) => [Number(record.date.slice(-2)), record]));
  const current = new Date();
  return <Card className="border-[#dcd8ce] p-5 shadow-none"><div className="flex items-center justify-between"><div><h2 className="font-bold">{monthLabel}</h2><p className="text-xs text-slate-500">Attendance map</p></div><div className="flex gap-1"><button aria-label="Previous month" onClick={() => setCursor(new Date(year, month - 1, 1))} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><ChevronLeft size={17} /></button><button aria-label="Next month" onClick={() => setCursor(new Date(year, month + 1, 1))} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><ChevronRight size={17} /></button></div></div><div className="mt-5 grid grid-cols-7 text-center">{weekdays.map((day) => <div key={day} className="pb-2 text-[10px] font-bold uppercase text-slate-400">{day}</div>)}{days.map((day, index) => { const record = recordMap.get(day); const isToday = day === current.getDate() && month === current.getMonth() && year === current.getFullYear(); return <div key={index} className="flex h-8 items-center justify-center">{day > 0 && day <= daysInMonth && <span title={record?.status.replace("_", " ")} className={cn("flex h-7 w-7 items-center justify-center rounded-md text-[11px] font-semibold text-slate-500", record && tones[record.status], isToday && "ring-2 ring-indigo-500 ring-offset-1")}>{day}</span>}</div>; })}</div><div className="mt-4 flex flex-wrap gap-3 border-t pt-4 text-[10px] font-semibold text-slate-500">{Object.entries(tones).map(([status, tone]) => <span key={status} className="flex items-center gap-1.5"><i className={cn("h-2 w-2 rounded-full", tone.split(" ")[0])} />{status.replace("_", " ")}</span>)}</div></Card>;
}
