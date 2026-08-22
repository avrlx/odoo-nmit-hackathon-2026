import { ChevronLeft, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const weekdays = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
export function MonthlyCalendar({ attendanceDates }: { attendanceDates: string[] }) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days = Array.from({ length: 42 }, (_, index) => index - firstWeekday + 1);
  const monthLabel = new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" }).format(now);
  const presentDays = new Set(attendanceDates.map((date) => Number(date.slice(-2))));
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-bold text-slate-900">{monthLabel}</h2>
          <p className="mt-1 text-sm text-slate-500">Monthly calendar</p>
        </div>
        <div className="flex gap-1">
          <button aria-label="Previous month" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><ChevronLeft size={18} /></button>
          <button aria-label="Next month" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><ChevronRight size={18} /></button>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-7 text-center">
        {weekdays.map((day) => <div key={day} className="pb-3 text-[11px] font-bold uppercase text-slate-400">{day}</div>)}
        {days.map((day, index) => (
          <div key={index} className="flex h-9 items-center justify-center">
            {day > 0 && day <= daysInMonth && (
              <span className={cn("relative flex h-8 w-8 items-center justify-center rounded-lg text-xs font-medium text-slate-600", day === now.getDate() && "bg-purple-600 font-bold text-white shadow-sm", presentDays.has(day) && day !== now.getDate() && "bg-emerald-50 text-emerald-700 after:absolute after:bottom-1 after:h-1 after:w-1 after:rounded-full after:bg-emerald-500")}>{day}</span>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
}
