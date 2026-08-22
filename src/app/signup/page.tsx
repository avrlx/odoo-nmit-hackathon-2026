import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";
import { getViewer } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default async function SignupPage() {
  if (!isSupabaseConfigured) redirect("/setup");
  const viewer = await getViewer();
  if (viewer) redirect(viewer.role === "admin" ? "/admin" : "/dashboard");
  return <AuthShell title="Create your account" description="Set up your Dayflow workspace access."><AuthForm mode="signup" /></AuthShell>;
}
