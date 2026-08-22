import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant = "active" | "pending" | "approved" | "rejected" | "neutral";

const variants: Record<BadgeVariant, string> = {
  active: "bg-emerald-50 text-emerald-700 ring-emerald-600/15 dark:bg-emerald-400/10 dark:text-emerald-300",
  approved: "bg-purple-50 text-purple-700 ring-purple-600/15 dark:bg-indigo-400/10 dark:text-indigo-300",
  pending: "bg-amber-50 text-amber-700 ring-amber-600/15 dark:bg-amber-400/10 dark:text-amber-300",
  rejected: "bg-rose-50 text-rose-700 ring-rose-600/15 dark:bg-rose-400/10 dark:text-rose-300",
  neutral: "bg-slate-100 text-slate-600 ring-slate-600/10 dark:bg-slate-700/70 dark:text-slate-300",
};

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ className, variant = "neutral", ...props }: BadgeProps) {
  return (
    <span
      className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset", variants[variant], className)}
      {...props}
    />
  );
}
