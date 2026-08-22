"use client";

import { CheckCircle2 } from "lucide-react";
import { useDayflow } from "@/components/providers/DayflowProvider";

export function Toast() {
  const { feedback } = useDayflow();
  if (!feedback) return null;
  return <div role="status" aria-live="polite" className="fixed right-4 top-24 z-[70] flex max-w-sm items-center gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-lg"><CheckCircle2 className="shrink-0 text-emerald-600" size={19} />{feedback}</div>;
}
