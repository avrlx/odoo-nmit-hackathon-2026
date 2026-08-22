"use client";

import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";

export default function SignupPage() {
  return <AuthShell title="Create your company" description="Set up your organization and first administrator account."><AuthForm mode="signup" /></AuthShell>;
}
