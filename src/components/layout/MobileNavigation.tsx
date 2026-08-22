"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck, CalendarDays, Home, MoreHorizontal, UserRound, UsersRound } from "lucide-react";
import { cn } from "@/lib/utils";
import type { UserRole } from "./Sidebar";

export function MobileNavigation({ role, onMore }: { role: UserRole; onMore: () => void }) {
  const pathname = usePathname();
  const items = role === "admin"
    ? [{ label: "Home", href: "/admin", icon: Home }, { label: "People", href: "/admin/employees", icon: UsersRound }, { label: "Leave", href: "/admin/leave", icon: CalendarDays }]
    : [{ label: "People", href: "/employees", icon: UsersRound }, { label: "Home", href: "/dashboard", icon: Home }, { label: "Attendance", href: "/attendance", icon: CalendarCheck }, { label: "Leave", href: "/leave", icon: CalendarDays }, { label: "Profile", href: "/profile", icon: UserRound }];

  return <nav aria-label="Mobile navigation" className="fixed inset-x-3 bottom-3 z-30 flex h-16 items-center justify-around rounded-2xl border border-slate-200/80 bg-white/95 px-2 shadow-[0_8px_30px_rgba(30,32,48,0.16)] backdrop-blur dark:border-slate-700 dark:bg-[#1c2234]/95 lg:hidden">{items.map((item) => { const Icon = item.icon; const active = pathname === item.href; return <Link key={item.href} href={item.href} className={cn("flex min-w-14 flex-col items-center gap-1 rounded-xl px-2 py-2 text-[10px] font-semibold transition", active ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-200" : "text-slate-500 dark:text-slate-400")}><Icon size={19} strokeWidth={active ? 2.4 : 1.8} />{item.label}</Link>; })}{role === "admin" && <button type="button" onClick={onMore} className="flex min-w-14 flex-col items-center gap-1 rounded-xl px-2 py-2 text-[10px] font-semibold text-slate-500 dark:text-slate-400"><MoreHorizontal size={19} />More</button>}</nav>;
}
