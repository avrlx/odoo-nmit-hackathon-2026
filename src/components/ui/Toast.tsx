"use client";

import { AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDayflow } from "@/components/providers/DayflowProvider";

export function Toast() {
  const { feedback, feedbackTone } = useDayflow();
  if (!feedback) return null;
  const Icon = feedbackTone === "error" ? AlertCircle : CheckCircle2;
  return <div role={feedbackTone === "error" ? "alert" : "status"} aria-live="polite" className={cn("fixed right-4 top-24 z-[70] flex max-w-sm items-center gap-3 rounded-xl border bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-lg", feedbackTone === "error" ? "border-rose-200" : "border-emerald-200")}><Icon className={cn("shrink-0", feedbackTone === "error" ? "text-rose-600" : "text-emerald-600")} size={19} />{feedback}</div>;
}
