import type { Metadata } from "next";
import "./globals.css";
import { DayflowProvider } from "@/components/providers/DayflowProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";

export const metadata: Metadata = {
  title: "StaffGrid — Human Resource Management System",
  description: "A modern HR workspace for attendance, leave, employee profiles and payroll management.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body><ThemeProvider><DayflowProvider>{children}</DayflowProvider></ThemeProvider></body>
    </html>
  );
}
