import { redirect } from "next/navigation";
import { getViewer } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default async function Home() {
  if (!isSupabaseConfigured) redirect("/setup");
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  redirect(viewer.role === "admin" ? "/admin" : "/dashboard");
}
