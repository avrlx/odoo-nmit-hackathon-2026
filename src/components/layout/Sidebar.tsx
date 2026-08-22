"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Banknote,
  CalendarCheck,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDayflow } from "@/components/providers/DayflowProvider";
import { StaffGridLogo } from "@/components/common/StaffGridLogo";

export type UserRole = "employee" | "admin";

interface SidebarProps {
  role: UserRole;
  open: boolean;
  onClose: () => void;
}

const employeeNavigation = [
  { name: "Employees", href: "/employees", icon: UsersRound },
  { name: "Home", href: "/dashboard", icon: LayoutDashboard },
  { name: "Profile", href: "/profile", icon: UserRound },
  { name: "Attendance", href: "/attendance", icon: CalendarCheck },
  { name: "Leave", href: "/leave", icon: CalendarDays },
  { name: "Payroll", href: "/payroll", icon: Banknote },
];

const adminNavigation = [
  { name: "Home", href: "/admin", icon: LayoutDashboard },
  { name: "People", href: "/admin/employees", icon: UsersRound },
  { name: "Attendance", href: "/admin/attendance", icon: CalendarCheck },
  { name: "Leave", href: "/admin/leave", icon: CalendarDays },
  { name: "Payroll", href: "/admin/payroll", icon: Banknote },
];

export function Sidebar({ role, open, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { logout } = useDayflow();
  const navigation = role === "admin" ? adminNavigation : employeeNavigation;

  return (
    <>
      <button
        aria-label="Close navigation"
        className={cn("fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-[2px] transition-opacity lg:hidden", open ? "opacity-100" : "pointer-events-none opacity-0")}
        onClick={onClose}
      />
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-[#dedbd3] bg-[#efede7] px-3 py-5 text-slate-800 shadow-2xl transition-transform duration-300 dark:border-slate-700 dark:bg-[#1a2031] dark:text-slate-200 lg:translate-x-0 lg:shadow-none",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-14 items-center justify-between px-2">
          <Link href={role === "admin" ? "/admin" : "/dashboard"} className="flex items-center gap-3" onClick={onClose}>
            <StaffGridLogo className="flex h-14 w-14 items-center justify-center rounded-2xl" width={56} height={56} />
            <span>
              <span className="block text-xl font-bold tracking-tight">StaffGrid</span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.24em] text-slate-500">Team workspace</span>
            </span>
          </Link>
          <button aria-label="Close sidebar" className="rounded-lg p-2 text-slate-500 hover:bg-white hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 lg:hidden" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="mt-8 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
          {role === "admin" ? "Administration" : "Employee workspace"}
        </div>
        <nav className="mt-3 flex-1 space-y-1">
          {navigation.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition",
                  active ? "bg-white text-indigo-700 shadow-sm ring-1 ring-slate-200 dark:bg-slate-700 dark:text-indigo-200 dark:ring-slate-600" : "text-slate-600 hover:bg-white/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100",
                )}
              >
                <Icon size={19} strokeWidth={active ? 2.3 : 1.8} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-300/70 pt-4 dark:border-slate-700">
          <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-600 transition hover:bg-white hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100">
              <LogOut size={19} />
              Logout
            </button>
        </div>
      </aside>
    </>
  );
}
