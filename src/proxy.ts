import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/lib/supabase/database.types";

export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.next({ request });

  let response = NextResponse.next({ request });
  const supabase = createServerClient<Database>(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data: auth } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;
  const publicPath = path === "/login" || path === "/signup" || path === "/forgot-password" || path === "/reset-password" || path.startsWith("/auth/callback") || path.startsWith("/api/auth/");
  const authEntryPath = path === "/login" || path === "/signup" || path === "/forgot-password";
  if (!auth.user) {
    if (!publicPath && !path.startsWith("/api/") && path !== "/") return NextResponse.redirect(new URL("/login", request.url));
    return response;
  }
  const { data: profile } = await supabase.from("profiles").select("role,must_change_password").eq("id", auth.user.id).single();
  if (!profile) return response;
  if (profile.must_change_password && path !== "/change-password" && !path.startsWith("/api/")) return NextResponse.redirect(new URL("/change-password", request.url));
  if (!profile.must_change_password && path === "/change-password") return NextResponse.redirect(new URL(profile.role === "admin" ? "/admin/employees" : "/employees", request.url));
  if (path.startsWith("/admin") && profile.role !== "admin") return NextResponse.redirect(new URL("/employees", request.url));
  if (authEntryPath) return NextResponse.redirect(new URL(profile.role === "admin" ? "/admin/employees" : "/employees", request.url));
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|icon.svg|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
