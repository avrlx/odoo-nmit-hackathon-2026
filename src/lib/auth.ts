import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "./supabase/config";
import { createClient } from "./supabase/server";
import type { Profile, UserRole } from "./supabase/types";

export async function getViewer(): Promise<Profile | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  return data;
}

export async function requireViewer(role?: UserRole) {
  if (!isSupabaseConfigured) redirect("/setup");
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  if (role && viewer.role !== role) redirect(viewer.role === "admin" ? "/admin" : "/dashboard");
  return viewer;
}
