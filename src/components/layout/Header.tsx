"use client";

import { ChevronDown, LogOut, Menu, Monitor, Moon, ShieldCheck, Sun, UserCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { useDayflow } from "@/components/providers/DayflowProvider";

interface HeaderProps { title: string; onMenuClick: () => void; userName?: string; userRole?: string; }

export function Header({ title, onMenuClick, userName = "StaffGrid User", userRole = "Employee" }: HeaderProps) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [themeReady, setThemeReady] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const { logout } = useDayflow();
  const { theme, setTheme } = useTheme();
  const isAdmin = userRole.toLowerCase().includes("admin");
  const initials = userName.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();

  useEffect(() => setThemeReady(true), []);
  useEffect(() => {
    function closeOutside(event: MouseEvent) { if (profileRef.current && !profileRef.current.contains(event.target as Node)) setProfileOpen(false); }
    document.addEventListener("mousedown", closeOutside);
    return () => document.removeEventListener("mousedown", closeOutside);
  }, []);

  return <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur dark:border-slate-700/70 dark:bg-[#1b2132]/95 sm:px-6 lg:px-8">
    <div className="flex min-w-0 items-center gap-3"><button aria-label="Open navigation" className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden" onClick={onMenuClick}><Menu size={21} /></button><h1 className="truncate text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-xl">{title}</h1></div>
    <div className="relative" ref={profileRef}>
      <button type="button" onClick={() => setProfileOpen((open) => !open)} aria-expanded={profileOpen} aria-haspopup="menu" className="flex items-center gap-3 rounded-xl p-1.5 transition hover:bg-slate-50 dark:hover:bg-slate-800"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 text-sm font-bold text-purple-700">{initials}</div><div className="hidden text-left sm:block"><p className="text-sm font-semibold leading-5 text-slate-800 dark:text-slate-100">{userName}</p><p className="text-xs text-slate-500">{userRole}</p></div><ChevronDown size={16} className={`hidden text-slate-400 transition-transform sm:block ${profileOpen ? "rotate-180" : ""}`} /></button>
      {profileOpen && <div role="menu" className="absolute right-0 top-14 z-50 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-[var(--surface-elevated)]">
        <div className="border-b border-slate-100 p-4 dark:border-slate-700"><p className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">{userName}</p><p className="text-xs text-slate-500">{userRole}</p></div>
        <div className="p-2"><Link href={isAdmin ? "/admin/profile" : "/profile"} role="menuitem" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"><UserCheck size={18} className="text-purple-600 dark:text-indigo-300" />My Profile</Link>
          <div className="mt-1 border-t border-slate-100 px-3 pb-2 pt-3 dark:border-slate-700"><p className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Appearance</p><div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">{([ ["light", Sun, "Light"], ["dark", Moon, "Dark"], ["system", Monitor, "System"] ] as const).map(([value, Icon, label]) => <button key={value} type="button" onClick={() => setTheme(value)} aria-pressed={themeReady && theme === value} className={`flex flex-col items-center gap-1 rounded-lg px-1 py-2 text-[10px] font-semibold transition ${themeReady && theme === value ? "bg-white text-purple-700 shadow-sm dark:bg-slate-600 dark:text-indigo-200" : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100"}`}><Icon size={15} />{label}</button>)}</div></div>
          <div className="flex items-center gap-3 rounded-xl px-3 py-3"><ShieldCheck size={18} className="text-purple-600" /><div><p className="text-sm font-medium text-slate-800 dark:text-slate-100">{isAdmin ? "Administrator Account" : "Employee Account"}</p><p className="text-xs text-slate-500">Authenticated access</p></div></div>
          <button type="button" onClick={() => { setProfileOpen(false); void logout(); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50"><LogOut size={18} />Logout</button>
        </div>
      </div>}
    </div>
  </header>;
}
