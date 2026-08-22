"use client";

import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";

export default function SignupPage() {
  return <AuthShell title="Demo accounts" description="This hackathon build runs entirely in your browser."><AuthForm mode="signup" /></AuthShell>;
}
