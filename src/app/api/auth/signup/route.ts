import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const strongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{10,}$/;

function companyCode(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return (words.length > 1 ? words.map((word) => word[0]).join("") : name.replace(/[^a-z0-9]/gi, "").slice(0, 3)).toUpperCase().slice(0, 6);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const companyName = String(body.companyName ?? "").trim();
    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const phone = String(body.phone ?? "").trim();
    const password = String(body.password ?? "");
    if (companyName.length < 2 || name.length < 2 || phone.length < 7 || !emailPattern.test(email) || !strongPassword.test(password)) {
      return NextResponse.json({ error: "Check all fields. Password needs 10+ characters with upper, lower, number, and symbol." }, { status: 400 });
    }
    const admin = getSupabaseAdmin();
    const { data: conflicts } = await admin.from("companies").select("id").ilike("name", companyName).limit(1);
    if (conflicts?.length) return NextResponse.json({ error: "A company or account with those details already exists." }, { status: 409 });
    const baseCode = companyCode(companyName) || "CO";
    let company: { id: string } | null = null;
    for (let suffix = 0; suffix < 20 && !company; suffix += 1) {
      const code = `${baseCode}${suffix || ""}`;
      const result = await admin.from("companies").insert({ name: companyName, code }).select("id").single();
      if (!result.error) company = result.data;
      else if (result.error.code !== "23505") throw result.error;
    }
    if (!company) throw new Error("Unable to allocate a unique company code.");
    const { data: authData, error: authError } = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: name } });
    if (authError || !authData.user) {
      await admin.from("companies").delete().eq("id", company.id);
      return NextResponse.json({ error: "A company or account with those details already exists." }, { status: 409 });
    }
    const { error: profileError } = await admin.from("profiles").insert({ id: authData.user.id, company_id: company.id, employee_id: `${baseCode}ADMIN0001`, login_id: `${baseCode}ADMIN0001`, full_name: name, email, phone, role: "admin", designation: "Administrator", must_change_password: false });
    if (profileError) {
      await admin.auth.admin.deleteUser(authData.user.id);
      await admin.from("companies").delete().eq("id", company.id);
      throw profileError;
    }
    const { error: leaveTypesError } = await admin.from("leave_types").insert([
      { company_id: company.id, name: "Paid Time Off", is_paid: true, requires_attachment: false },
      { company_id: company.id, name: "Sick Leave", is_paid: true, requires_attachment: true },
      { company_id: company.id, name: "Unpaid Leave", is_paid: false, requires_attachment: false },
    ]);
    if (leaveTypesError) {
      await admin.from("companies").delete().eq("id", company.id);
      await admin.auth.admin.deleteUser(authData.user.id);
      throw leaveTypesError;
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("signup failed", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Unable to create the workspace. Please try again." }, { status: 500 });
  }
}
