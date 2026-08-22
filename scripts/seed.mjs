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
for (const person of people) {
  const listing = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 });
  let user = listing.data.users.find((item) => item.email === person.email);
  if (!user) {
    const created = await supabase.auth.admin.createUser({ email: person.email, password: person.password, email_confirm: true, user_metadata: { full_name: person.full_name } });
    if (created.error) throw created.error; user = created.data.user;
  }
  const profile = await supabase.from("profiles").upsert({ id: user.id, company_id: companyId, employee_id: person.login_id, login_id: person.login_id, full_name: person.full_name, email: person.email, role: person.role, department: person.department, designation: person.designation, joining_date: person.joining_date, must_change_password: false }, { onConflict: "id" });
  if (profile.error) throw profile.error;
}
await supabase.from("leave_types").upsert([
  { company_id: companyId, name: "Paid Time Off", is_paid: true },
  { company_id: companyId, name: "Sick Leave", is_paid: true, requires_attachment: true },
  { company_id: companyId, name: "Unpaid Leave", is_paid: false },
], { onConflict: "company_id,name" });
const currentYear = new Date().getFullYear();
await supabase.from("public_holidays").upsert([
  { company_id: companyId, name: "Republic Day", date: `${currentYear}-01-26`, description: "National holiday" },
  { company_id: companyId, name: "Independence Day", date: `${currentYear}-08-15`, description: "National holiday" },
  { company_id: companyId, name: "Gandhi Jayanti", date: `${currentYear}-10-02`, description: "National holiday" },
], { onConflict: "company_id,date" });
console.log("Demo company and Auth users created. Login IDs: OIADMIN0001, OIJODO20220001, OIMESI20230001");
