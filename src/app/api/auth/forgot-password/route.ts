import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { getSupabaseRouteClient } from "@/lib/supabase/route-client";

export async function POST(request: Request) {
  const response = { message: "If an account matches those details, a password reset link has been sent." };
  try {
    const { identifier } = await request.json();
    if (typeof identifier !== "string" || !identifier.trim()) return NextResponse.json(response);
    let email = identifier.trim().toLowerCase();
    if (!email.includes("@")) {
      const admin = getSupabaseAdmin();
      const { data } = await admin.from("profiles").select("email").eq("login_id", identifier.trim().toUpperCase()).maybeSingle();
      if (!data?.email) return NextResponse.json(response);
      email = data.email;
    }
    const supabase = await getSupabaseRouteClient();
    const origin = new URL(request.url).origin;
    await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${origin}/auth/callback?next=/reset-password` });
    return NextResponse.json(response);
  } catch {
    return NextResponse.json(response);
  }
}
