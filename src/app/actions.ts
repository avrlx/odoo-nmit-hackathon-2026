"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { LeaveStatus, PaymentStatus, UserRole } from "@/lib/supabase/types";

export interface ActionState {
  error?: string;
  success?: string;
}

const value = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();
const numberValue = (formData: FormData, key: string) => Number(formData.get(key) ?? 0);

export async function loginAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const email = value(formData, "email");
  const password = value(formData, "password");
  if (!email || !password) return { error: "Email and password are required." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message };
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.session.user.id).single();
  redirect(profile?.role === "admin" ? "/admin" : "/dashboard");
}

export async function signupAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const fullName = value(formData, "full_name");
  const employeeId = value(formData, "employee_id");
  const email = value(formData, "email");
  const password = value(formData, "password");
  const role = value(formData, "role") === "admin" ? "admin" : "employee";
  if (!fullName || !employeeId || !email || password.length < 8) {
    return { error: "Complete every field and use a password of at least 8 characters." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName, employee_id: employeeId, role } },
  });
  if (error) return { error: error.message };
  if (!data.session) return { success: "Account created. Check your email to confirm your account, then sign in." };
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.session.user.id).single();
  redirect(profile?.role === "admin" ? "/admin" : "/dashboard");
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function updateProfileAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const viewer = await requireViewer("employee");
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({
    phone: value(formData, "phone") || null,
    address: value(formData, "address") || null,
    avatar_url: value(formData, "avatar_url") || null,
  }).eq("id", viewer.id);
  if (error) return { error: error.message };
  revalidatePath("/profile");
  return { success: "Profile updated successfully." };
}

export async function checkInAction() {
  await requireViewer("employee");
  const supabase = await createClient();
  const { error } = await supabase.rpc("attendance_check_in");
  if (error) redirect(`/attendance?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/attendance");
  revalidatePath("/dashboard");
  redirect("/attendance?success=Checked+in+successfully");
}

export async function checkOutAction() {
  await requireViewer("employee");
  const supabase = await createClient();
  const { error } = await supabase.rpc("attendance_check_out");
  if (error) redirect(`/attendance?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/attendance");
  revalidatePath("/dashboard");
  redirect("/attendance?success=Checked+out+successfully");
}

export async function applyLeaveAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  const viewer = await requireViewer("employee");
  const leaveType = value(formData, "leave_type") as "Casual" | "Sick" | "Paid" | "Unpaid";
  const startDate = value(formData, "start_date");
  const endDate = value(formData, "end_date");
  const reason = value(formData, "reason");
  if (!leaveType || !startDate || !endDate || !reason) return { error: "All leave fields are required." };
  if (endDate < startDate) return { error: "End date cannot be before the start date." };

  const supabase = await createClient();
  const { error } = await supabase.from("leave_requests").insert({
    employee_id: viewer.id,
    leave_type: leaveType,
    start_date: startDate,
    end_date: endDate,
    reason,
  });
  if (error) return { error: error.message };
  revalidatePath("/leave");
  revalidatePath("/dashboard");
  return { success: "Leave request submitted." };
}

export async function reviewLeaveAction(formData: FormData) {
  await requireViewer("admin");
  const requestId = value(formData, "request_id");
  const status = value(formData, "status") as LeaveStatus;
  const adminComment = value(formData, "admin_comment");
  if (!requestId || !["approved", "rejected"].includes(status)) return;
  const supabase = await createClient();
  await supabase.from("leave_requests").update({ status, admin_comment: adminComment || null }).eq("id", requestId);
  revalidatePath("/admin");
  revalidatePath("/admin/leave");
}

export async function adminUpdateEmployeeAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requireViewer("admin");
  const targetId = value(formData, "target_id");
  const fullName = value(formData, "full_name");
  const joiningDate = value(formData, "joining_date");
  if (!targetId || !fullName || !joiningDate) return { error: "Name and joining date are required." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_update_employee", {
    target_id: targetId,
    new_full_name: fullName,
    new_department: value(formData, "department"),
    new_designation: value(formData, "designation"),
    new_phone: value(formData, "phone"),
    new_address: value(formData, "address"),
    new_joining_date: joiningDate,
    new_role: (value(formData, "role") === "admin" ? "admin" : "employee") as UserRole,
  });
  if (error) return { error: error.message };
  revalidatePath("/admin/employees");
  revalidatePath(`/admin/employees/${targetId}`);
  return { success: "Employee updated successfully." };
}

export async function upsertPayrollAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requireViewer("admin");
  const id = value(formData, "id");
  const employeeId = value(formData, "employee_id");
  const monthInput = value(formData, "month");
  const month = monthInput ? `${monthInput}-01` : "";
  const basicSalary = numberValue(formData, "basic_salary");
  const allowances = numberValue(formData, "allowances");
  const deductions = numberValue(formData, "deductions");
  const paymentStatus = (value(formData, "payment_status") === "paid" ? "paid" : "pending") as PaymentStatus;
  if (!employeeId || !month || [basicSalary, allowances, deductions].some((amount) => !Number.isFinite(amount) || amount < 0)) {
    return { error: "Enter a valid employee, month, and non-negative salary amounts." };
  }
  const supabase = await createClient();
  const payload = { employee_id: employeeId, month, basic_salary: basicSalary, allowances, deductions, payment_status: paymentStatus };
  const result = id
    ? await supabase.from("payroll").update(payload).eq("id", id)
    : await supabase.from("payroll").upsert(payload, { onConflict: "employee_id,month" });
  if (result.error) return { error: result.error.message };
  revalidatePath("/admin/payroll");
  revalidatePath("/payroll");
  return { success: id ? "Payroll updated." : "Payroll saved." };
}
