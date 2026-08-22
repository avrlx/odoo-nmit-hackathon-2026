import type { SupabaseClient } from "@supabase/supabase-js";
import type { DayflowState, User } from "./types";
import type { Database } from "./supabase/database.types";

type Client = SupabaseClient<Database>;
type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
type DirectoryRow = Database["public"]["Functions"]["get_company_directory"]["Returns"][number];

function profileToUser(profile: ProfileRow | DirectoryRow): User {
  return {
    id: profile.id,
    employee_id: profile.employee_id,
    login_id: profile.login_id ?? profile.employee_id,
    company_id: profile.company_id ?? "",
    must_change_password: profile.must_change_password,
    full_name: profile.full_name,
    email: profile.email,
    role: profile.role,
    department: profile.department ?? "",
    designation: profile.designation ?? "",
    phone: "phone" in profile ? profile.phone ?? "" : "",
    address: "address" in profile ? profile.address ?? "" : "",
    joining_date: profile.joining_date ?? "",
    avatar_url: profile.avatar_url ?? "",
    employment_type: profile.employment_type,
    location: profile.location ?? "",
    manager_id: profile.manager_id,
    work_status: "work_status" in profile ? profile.work_status : undefined,
    employment_status: profile.status.toLowerCase() === "on_leave" ? "On leave" : "Active",
    created_at: profile.created_at,
  };
}

export async function fetchCurrentProfile(client: Client, userId: string) {
  const { data, error } = await client.from("profiles").select("*").eq("id", userId).single();
  if (error) throw new Error(error.code === "PGRST116" ? "No Dayflow profile is linked to this Auth user." : error.message);
  return profileToUser(data);
}

export async function fetchDayflowState(client: Client, currentProfile: User): Promise<DayflowState> {
  const [profilesResult, attendanceResult, leaveResult, payrollResult, balancesResult, holidaysResult] = await Promise.all([
    currentProfile.role === "admin" ? client.from("profiles").select("*").order("full_name") : client.rpc("get_company_directory"),
    client.from("attendance").select("*").order("attendance_date", { ascending: false }),
    client.from("leave_requests").select("*").order("created_at", { ascending: false }),
    client.from("payroll").select("*").order("payroll_month", { ascending: false }),
    currentProfile.role === "employee" ? client.rpc("get_my_leave_balances") : Promise.resolve({ data: [], error: null }),
    client.from("public_holidays").select("id,name,date,description").order("date"),
  ]);
  const error = profilesResult.error ?? attendanceResult.error ?? leaveResult.error ?? payrollResult.error ?? balancesResult.error ?? holidaysResult.error;
  if (error) throw new Error(error.message);
  return {
    users: (profilesResult.data ?? []).map((profile) => profileToUser(profile)).map((profile) => profile.id === currentProfile.id ? { ...currentProfile, work_status: profile.work_status } : profile),
    attendance: (attendanceResult.data ?? []).map((row) => ({ id: row.id, employee_id: row.employee_id, date: row.attendance_date, check_in: row.check_in, check_out: row.check_out, status: row.status })),
    leaveRequests: (leaveResult.data ?? []).map((row) => ({ id: row.id, employee_id: row.employee_id, leave_type: row.leave_type, start_date: row.start_date, end_date: row.end_date, reason: row.reason ?? "", status: row.status, admin_comment: row.admin_comment ?? "", reviewed_by: row.reviewed_by, created_at: row.created_at })),
    payroll: (payrollResult.data ?? []).map((row) => ({ id: row.id, employee_id: row.employee_id, month: row.payroll_month, basic_salary: Number(row.basic_salary), hra: Number(row.hra), allowances: Number(row.allowances), deductions: Number(row.deductions), net_salary: Number(row.net_salary), payment_status: row.payment_status })),
    leaveBalances: (balancesResult.data ?? []).map((row) => ({ name: row.name, allocated: Number(row.allocated), used: Number(row.used), available: Number(row.available) })),
    holidays: (holidaysResult.data ?? []).map((row) => ({ id: row.id, name: row.name, date: row.date, description: row.description ?? "" })),
  };
}
