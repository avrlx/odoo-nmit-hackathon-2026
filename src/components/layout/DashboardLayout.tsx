"use client";

import { useState, type ReactNode } from "react";
import { Header } from "./Header";
import { Sidebar, type UserRole } from "./Sidebar";
import { MobileNavigation } from "./MobileNavigation";
import { Toast } from "@/components/ui/Toast";

interface DashboardLayoutProps {
  children: ReactNode;
  role: UserRole;
  title: string;
  userName: string;
}

export function DashboardLayout({ children, role, title, userName }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f6f5f1] dark:bg-[var(--background)] dark:text-slate-100">
      <Sidebar role={role} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="min-h-screen lg:pl-60">
        <Header title={title} onMenuClick={() => setSidebarOpen(true)} userName={userName} userRole={role === "admin" ? "Administrator" : "Employee"} />
        <main className="mx-auto max-w-[1500px] p-4 pb-24 sm:p-6 sm:pb-24 lg:p-8">{children}</main>
      </div>
      <MobileNavigation role={role} onMore={() => setSidebarOpen(true)} />
      <Toast />
    </div>
  );
}
