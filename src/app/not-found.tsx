import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { StaffGridLogo } from "@/components/common/StaffGridLogo";

export default function NotFound() {
  return <main className="flex min-h-screen items-center justify-center bg-[#f6f5f1] p-4 dark:bg-[var(--background)]"><div className="max-w-md text-center"><StaffGridLogo className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl" width={80} height={80} /><p className="mt-8 text-xs font-bold uppercase tracking-[0.22em] text-indigo-600">404 · Off the flow</p><h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100">This workspace page doesn’t exist.</h1><p className="mt-4 text-sm leading-6 text-slate-500 dark:text-slate-400">The link may be outdated, or the page may have moved. StaffGrid can take you back to the right workspace.</p><Link href="/" className="mx-auto mt-7 inline-flex h-11 items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700"><ArrowLeft size={17} />Back to StaffGrid</Link></div></main>;
}
