"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="flex min-h-screen items-center justify-center bg-[#f6f5f1] p-4"><div className="max-w-md rounded-2xl border bg-white p-8 text-center shadow-card"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600"><AlertTriangle size={23} /></span><h1 className="mt-5 text-xl font-bold text-slate-900">Something went wrong</h1><p className="mt-2 text-sm text-slate-500">We couldn&apos;t load this workspace. Try again to return to your StaffGrid workspace.</p><Button className="mt-6" onClick={reset}>Try again</Button></div></main>;
}
