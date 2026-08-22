"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="flex min-h-screen items-center justify-center bg-[#f6f5f1] p-4 dark:bg-[var(--background)]"><div className="max-w-md rounded-2xl border bg-white p-8 text-center shadow-card dark:border-slate-700 dark:bg-[var(--surface)]"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-400/10 dark:text-rose-300"><AlertTriangle size={23} /></span><h1 className="mt-5 text-xl font-bold text-slate-900 dark:text-slate-100">Something went wrong</h1><p className="mt-2 text-sm text-slate-500 dark:text-slate-400">We couldn&apos;t load this workspace. Try again to return to your StaffGrid workspace.</p><Button className="mt-6" onClick={reset}>Try again</Button></div></main>;
}
