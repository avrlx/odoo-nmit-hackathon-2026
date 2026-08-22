"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";
import { useDayflow } from "@/components/providers/DayflowProvider";

export default function LoginPage() {
  const { ready, currentUser } = useDayflow();
  const router = useRouter();
  useEffect(() => { if (ready && currentUser) router.replace(currentUser.role === "admin" ? "/admin" : "/dashboard"); }, [currentUser, ready, router]);
  return <AuthShell title="Welcome back" description="Sign in with a StaffGrid demo account."><AuthForm mode="login" /></AuthShell>;
}
