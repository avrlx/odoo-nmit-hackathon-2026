"use client";

import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";

export default function SignupPage() {
  return <AuthShell title="Demo accounts" description="Use an Auth account linked to a Dayflow profile."><AuthForm mode="signup" /></AuthShell>;
}
