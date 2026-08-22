"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";
import { useDayflow } from "@/components/providers/DayflowProvider";

export default function LoginPage() {
  const { ready, currentUser } = useDayflow();
  const router = useRouter();
  useEffect(() => { if (ready && currentUser) router.replace(currentUser.must_change_password ? "/change-password" : currentUser.role === "admin" ? "/admin/employees" : "/employees"); }, [currentUser, ready, router]);
  return <AuthShell title="Welcome back" description="Sign in with your Login ID or work email."><AuthForm mode="login" /></AuthShell>;
}
