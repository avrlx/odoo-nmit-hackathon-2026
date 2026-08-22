import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";
import { getViewer } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default async function LoginPage() {
  if (!isSupabaseConfigured) redirect("/setup");
  const viewer = await getViewer();
  if (viewer) redirect(viewer.role === "admin" ? "/admin" : "/dashboard");
  return <AuthShell title="Welcome back" description="Sign in to continue to your workspace."><AuthForm mode="login" /></AuthShell>;
}
