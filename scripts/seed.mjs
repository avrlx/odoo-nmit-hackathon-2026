import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const adminPassword = process.env.DEMO_ADMIN_PASSWORD;
const employeePassword = process.env.DEMO_EMPLOYEE_PASSWORD;
if (!url || !key || !adminPassword || !employeePassword) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, DEMO_ADMIN_PASSWORD, and DEMO_EMPLOYEE_PASSWORD before seeding.");
  process.exit(1);
}
const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const companyResult = await supabase.from("companies").upsert({ name: "Dayflow Demo India", code: "OI" }, { onConflict: "code" }).select("id").single();
if (companyResult.error) throw companyResult.error;
const companyId = companyResult.data.id;
const people = [
  { email: "admin@dayflow.demo", password: adminPassword, login_id: "OIADMIN0001", full_name: "Priya Sharma", role: "admin", department: "People Operations", designation: "HR Administrator", joining_date: "2022-04-11" },
  { email: "employee@dayflow.demo", password: employeePassword, login_id: "OIJODO20220001", full_name: "John Doe", role: "employee", department: "Engineering", designation: "Product Engineer", joining_date: "2022-06-15" },
  { email: "meera@dayflow.demo", password: employeePassword, login_id: "OIMESI20230001", full_name: "Meera Singh", role: "employee", department: "Design", designation: "Product Designer", joining_date: "2023-08-07" },
];
const seededPeople = [];
for (const person of people) {
  const listing = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 });
  let user = listing.data.users.find((item) => item.email === person.email);
  if (!user) {
    const created = await supabase.auth.admin.createUser({ email: person.email, password: person.password, email_confirm: true, user_metadata: { full_name: person.full_name } });
    if (created.error) throw created.error; user = created.data.user;
  }
  const profile = await supabase.from("profiles").upsert({ id: user.id, company_id: companyId, employee_id: person.login_id, login_id: person.login_id, full_name: person.full_name, email: person.email, role: person.role, department: person.department, designation: person.designation, joining_date: person.joining_date, must_change_password: false }, { onConflict: "id" });
  if (profile.error) throw profile.error;
  seededPeople.push({ ...person, id: user.id });
}
const leaveTypeResult = await supabase.from("leave_types").upsert([
  { company_id: companyId, name: "Paid Time Off", is_paid: true, requires_attachment: false },
  { company_id: companyId, name: "Sick Leave", is_paid: true, requires_attachment: true },
  { company_id: companyId, name: "Unpaid Leave", is_paid: false, requires_attachment: false },
], { onConflict: "company_id,name" }).select("id,name");
if (leaveTypeResult.error) throw leaveTypeResult.error;
const currentYear = new Date().getFullYear();
await supabase.from("public_holidays").upsert([
  { company_id: companyId, name: "Republic Day", date: `${currentYear}-01-26`, description: "National holiday" },
  { company_id: companyId, name: "Independence Day", date: `${currentYear}-08-15`, description: "National holiday" },
  { company_id: companyId, name: "Gandhi Jayanti", date: `${currentYear}-10-02`, description: "National holiday" },
], { onConflict: "company_id,date" });
const employees = seededPeople.filter((person) => person.role === "employee");
const allocations = employees.flatMap((employee) => leaveTypeResult.data.map((type) => ({
  company_id: companyId,
  employee_id: employee.id,
  leave_type_id: type.id,
  year: currentYear,
  allocated: type.name === "Paid Time Off" ? 24 : type.name === "Sick Leave" ? 7 : 365,
  used: 0,
})));
const allocationResult = await supabase.from("leave_allocations").upsert(allocations, { onConflict: "employee_id,leave_type_id,year" });
if (allocationResult.error) throw allocationResult.error;

const today = new Date();
const isoDate = (date) => date.toISOString().slice(0, 10);
const employeeOne = employees[0];
const employeeTwo = employees[1];
const yesterday = new Date(today); yesterday.setUTCDate(yesterday.getUTCDate() - 1);
const attendanceResult = await supabase.from("attendance").upsert([
  { employee_id: employeeOne.id, attendance_date: isoDate(yesterday), check_in: `${isoDate(yesterday)}T03:35:00.000Z`, check_out: `${isoDate(yesterday)}T12:15:00.000Z`, status: "present" },
  { employee_id: employeeTwo.id, attendance_date: isoDate(yesterday), check_in: `${isoDate(yesterday)}T03:45:00.000Z`, check_out: `${isoDate(yesterday)}T12:05:00.000Z`, status: "present" },
], { onConflict: "employee_id,attendance_date" });
if (attendanceResult.error) throw attendanceResult.error;

const leaveStart = new Date(today); leaveStart.setUTCDate(leaveStart.getUTCDate() + 7);
const leaveEnd = new Date(leaveStart); leaveEnd.setUTCDate(leaveEnd.getUTCDate() + 1);
const existingLeave = await supabase.from("leave_requests").select("id").eq("employee_id", employeeOne.id).eq("reason", "Demo family event").maybeSingle();
if (!existingLeave.data) {
  const leaveResult = await supabase.from("leave_requests").insert({ employee_id: employeeOne.id, leave_type: "Paid Time Off", start_date: isoDate(leaveStart), end_date: isoDate(leaveEnd), number_of_days: 2, reason: "Demo family event", status: "pending" });
  if (leaveResult.error) throw leaveResult.error;
}

for (const [index, employee] of employees.entries()) {
  const wage = index === 0 ? 85000 : 78000;
  const salaryResult = await supabase.from("salary_structures").upsert({ company_id: companyId, employee_id: employee.id, monthly_wage: wage, working_days_per_week: 5, break_hours: 1, pf_employee: 1800, pf_employer: 1800, professional_tax: 200 }, { onConflict: "employee_id" });
  if (salaryResult.error) throw salaryResult.error;
  const month = `${currentYear}-${String(today.getUTCMonth() + 1).padStart(2, "0")}-01`;
  const payrollResult = await supabase.from("payroll").upsert({ employee_id: employee.id, payroll_month: month, basic_salary: wage * 0.5, hra: wage * 0.25, allowances: wage * 0.25, deductions: 2000, payment_status: "pending" }, { onConflict: "employee_id,payroll_month" });
  if (payrollResult.error) throw payrollResult.error;
}
console.log("Demo company and Auth users created. Login IDs: OIADMIN0001, OIJODO20220001, OIMESI20230001");
