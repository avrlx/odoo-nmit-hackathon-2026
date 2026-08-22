import type { Metadata } from "next";
import "./globals.css";
import { DayflowProvider } from "@/components/providers/DayflowProvider";

export const metadata: Metadata = {
  title: "Dayflow HRMS",
  description: "Modern human resource management, made simple.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body><DayflowProvider>{children}</DayflowProvider></body>
    </html>
  );
}
