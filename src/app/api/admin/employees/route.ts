import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { getSupabaseRouteClient } from "@/lib/supabase/route-client";
import { randomBytes } from "crypto";

export async function POST(request: Request) {
  try {
    const session = await getSupabaseRouteClient();
    const { data: auth } = await session.auth.getUser();
    if (!auth.user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    const admin = getSupabaseAdmin();
    const { data: actor } = await admin.from("profiles").select("role,company_id").eq("id", auth.user.id).single();
    if (actor?.role !== "admin" || !actor.company_id) return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    const body = await request.json();
    const firstName = String(body.firstName ?? "").trim();
    const lastName = String(body.lastName ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const joiningDate = String(body.joiningDate ?? "");
    if (!firstName || !lastName || !email.includes("@") || !/^\d{4}-\d{2}-\d{2}$/.test(joiningDate)) return NextResponse.json({ error: "Name, work email, and joining date are required." }, { status: 400 });
    const { data: loginId, error: idError } = await admin.rpc("generate_employee_login_id", { target_company: actor.company_id, first_name: firstName, last_name: lastName, joining_date: joiningDate });
    if (idError || !loginId) throw idError ?? new Error("Could not generate Login ID.");
    const temporaryPassword = `Df!${randomBytes(9).toString("base64url")}9aA`;
    const { data: created, error: createError } = await admin.auth.admin.createUser({ email, password: temporaryPassword, email_confirm: true, user_metadata: { full_name: `${firstName} ${lastName}` } });
    if (createError || !created.user) return NextResponse.json({ error: "An employee with that email already exists." }, { status: 409 });
    const { error: insertError } = await admin.from("profiles").insert({ id: created.user.id, company_id: actor.company_id, employee_id: loginId, login_id: loginId, full_name: `${firstName} ${lastName}`, email, phone: String(body.phone ?? ""), department: String(body.department ?? ""), designation: String(body.designation ?? ""), manager_id: body.managerId || null, location: String(body.location ?? ""), joining_date: joiningDate, employment_type: String(body.employmentType ?? "Full Time"), role: "employee", must_change_password: true });
    if (insertError) { await admin.auth.admin.deleteUser(created.user.id); throw insertError; }
    const { data: leaveTypes, error: leaveTypesError } = await admin.from("leave_types").select("id,name").eq("company_id", actor.company_id);
    if (leaveTypesError || leaveTypes?.length !== 3) {
      await admin.from("profiles").delete().eq("id", created.user.id);
      await admin.auth.admin.deleteUser(created.user.id);
      throw leaveTypesError ?? new Error("Company leave types are not configured.");
    }
    const currentYear = Number(new Intl.DateTimeFormat("en", { timeZone: "Asia/Kolkata", year: "numeric" }).format(new Date()));
    const year = Math.max(currentYear, Number(joiningDate.slice(0, 4)));
    const { error: allocationsError } = await admin.from("leave_allocations").insert(leaveTypes.map((type) => ({ company_id: actor.company_id, employee_id: created.user.id, leave_type_id: type.id, year, allocated: type.name === "Paid Time Off" ? 24 : type.name === "Sick Leave" ? 7 : 365, used: 0 })));
    if (allocationsError) {
      await admin.from("profiles").delete().eq("id", created.user.id);
      await admin.auth.admin.deleteUser(created.user.id);
      throw allocationsError;
    }
    return NextResponse.json({ loginId, temporaryPassword });
  } catch (error) {
    console.error("employee creation failed", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Unable to create employee." }, { status: 500 });
  }
}
