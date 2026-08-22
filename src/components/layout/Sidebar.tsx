"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Banknote,
  Building2,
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

export type UserRole = "employee" | "admin";

interface SidebarProps {
  role: UserRole;
  open: boolean;
  onClose: () => void;
}

const employeeNavigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Profile", href: "/profile", icon: UserRound },
  { name: "Attendance", href: "/attendance", icon: CalendarCheck },
  { name: "Leave Requests", href: "/leave", icon: CalendarDays },
  { name: "Payroll", href: "/payroll", icon: Banknote },
];

const adminNavigation = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Employees", href: "/admin/employees", icon: UsersRound },
  { name: "Attendance", href: "/admin/attendance", icon: CalendarCheck },
  { name: "Leave Requests", href: "/admin/leave", icon: CalendarDays },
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
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-navy-950 px-4 py-5 text-white shadow-2xl transition-transform duration-300 lg:translate-x-0 lg:shadow-none",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-14 items-center justify-between px-2">
          <Link href={role === "admin" ? "/admin" : "/dashboard"} className="flex items-center gap-3" onClick={onClose}>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500 text-white shadow-lg shadow-purple-950/30">
              <Building2 size={21} strokeWidth={2.2} />
            </span>
            <span>
              <span className="block text-xl font-bold tracking-tight">Dayflow</span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.24em] text-slate-500">HR Management</span>
            </span>
          </Link>
          <button aria-label="Close sidebar" className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden" onClick={onClose}>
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
                  active ? "bg-purple-600 text-white shadow-lg shadow-purple-950/25" : "text-slate-400 hover:bg-white/[0.06] hover:text-white",
                )}
              >
                <Icon size={19} strokeWidth={active ? 2.3 : 1.8} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 pt-4">
            <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-400 transition hover:bg-white/[0.06] hover:text-white">
              <LogOut size={19} />
              Logout
            </button>
        </div>
      </aside>
    </>
  );
}
