import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { getSupabaseRouteClient } from "@/lib/supabase/route-client";

export async function POST(request: Request) {
  const invalid = () => NextResponse.json({ error: "Invalid login ID/email or password." }, { status: 401 });
  try {
    const { identifier, password } = await request.json();
    if (typeof identifier !== "string" || typeof password !== "string" || !identifier.trim() || !password) return invalid();
    let email = identifier.trim().toLowerCase();
    if (!email.includes("@")) {
      const admin = getSupabaseAdmin();
      const { data } = await admin.from("profiles").select("email").eq("login_id", identifier.trim().toUpperCase()).maybeSingle();
      if (!data?.email) return invalid();
      email = data.email;
    }
    const supabase = await getSupabaseRouteClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) return invalid();
    const { data: profile } = await supabase.from("profiles").select("role,must_change_password").eq("id", data.user.id).single();
    if (!profile) { await supabase.auth.signOut(); return invalid(); }
    return NextResponse.json({ role: profile.role, mustChangePassword: profile.must_change_password });
  } catch {
    return invalid();
  }
}
