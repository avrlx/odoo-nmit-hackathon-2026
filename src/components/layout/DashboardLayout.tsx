"use client";

import { useState, type ReactNode } from "react";
import { Header } from "./Header";
import { Sidebar, type UserRole } from "./Sidebar";

interface DashboardLayoutProps {
  children: ReactNode;
  role: UserRole;
  title: string;
  userName: string;
}

export function DashboardLayout({ children, role, title, userName }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f7f8fc]">
      <Sidebar role={role} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="min-h-screen lg:pl-72">
        <Header title={title} onMenuClick={() => setSidebarOpen(true)} userName={userName} userRole={role === "admin" ? "Administrator" : "Employee"} />
        <main className="mx-auto max-w-[1600px] p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
