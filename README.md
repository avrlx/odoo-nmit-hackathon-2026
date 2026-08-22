# Dayflow

Dayflow is a full-stack Human Resource Management System for attendance, leave, employee profiles, and payroll. The existing Flow Workspace UI is backed by Supabase PostgreSQL, Supabase Auth, and Row Level Security.

## Features

### Employee workspace

- Live dashboard and attendance summary
- Database-backed check-in and check-out with one daily record
- Attendance history and monthly status calendar
- Leave requests with approval status and HR comments
- Employee identity profile with protected personal editing
- Read-only monthly payslips

### Admin workspace

- Workforce Today operational dashboard
- Searchable employee directory and employee editing
- Organization-wide attendance views and filters
- Leave approval/rejection with reviewer and comment tracking
- Payroll creation, automatic net-pay calculation, and payment status

## Tech stack

- Next.js App Router, React, and TypeScript
- Tailwind CSS and lucide-react
- Supabase PostgreSQL and Supabase Auth
- Row Level Security for employee/admin authorization

## Requirements

- Node.js 22 LTS recommended
- npm 10 or newer
- A Supabase project

## Installation and Supabase setup

1. Clone and install the project.

   ```bash
   git clone https://github.com/avrlx/odoo-nmit-hackathon-2026.git
   cd odoo-nmit-hackathon-2026
   npm install
   ```

2. Create a project at [Supabase](https://supabase.com/dashboard).

3. Copy `.env.example` to `.env.local`.

   ```bash
   cp .env.example .env.local
   ```

4. In Supabase, open **Project Settings → API**. Copy the Project URL and anon/publishable key into `.env.local`:

   ```text
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-or-publishable-key
   ```

   Never place a service-role key in this application.

5. Open the Supabase SQL Editor and run [`supabase/migrations/001_dayflow_schema.sql`](supabase/migrations/001_dayflow_schema.sql). This creates the tables, constraints, indexes, calculation/check-in functions, triggers, and RLS policies.

6. Run [`supabase/seed.sql`](supabase/seed.sql) in the SQL Editor. It creates realistic profiles, attendance, leave, and payroll records using deterministic placeholder profile IDs.

7. In **Authentication → Users**, manually create and confirm these two Auth users (or reset the existing users so their passwords match):

   | Role | Email | Password |
   | --- | --- | --- |
   | Employee | `employee@dayflow.com` | `DayflowEmp#2026!47` |
   | Admin | `admin@dayflow.com` | `DayflowAdmin#2026!91` |

   The frontend intentionally stores only the public demo email addresses. Supabase Auth passwords are not hardcoded in the client bundle and must be configured manually in the Supabase dashboard. On the login screen, enter the matching password and choose **Continue as Employee** or **Continue as Admin**; the shortcut selects the account and signs in when a password is already entered.

8. Link the seeded profile rows to the new Auth IDs. Run this in the SQL Editor after both users exist:

   ```sql
   begin;

   update public.profiles
   set id = (select id from auth.users where lower(email) = 'employee@dayflow.com')
   where lower(email) = 'employee@dayflow.com';

   update public.profiles
   set id = (select id from auth.users where lower(email) = 'admin@dayflow.com')
   where lower(email) = 'admin@dayflow.com';

   commit;
   ```

   Foreign keys use `on update cascade`, so the employee attendance, leave, payroll, and reviewer references are updated automatically. Verify that each subquery returns exactly one Auth user before running the block.

9. Start Dayflow.

   ```bash
   npm run dev
   ```

10. Open [http://localhost:3000](http://localhost:3000) and sign in with either configured account.

## Security model

- Employees can read only their own profile, attendance, leave, and payroll.
- Employee profile updates are limited by a database trigger to phone, address, and avatar URL.
- Admin access is determined from `profiles.role` inside a security-definer database helper—not from client input.
- Admins can manage profiles, attendance, leave, and payroll through RLS policies.
- Check-in/check-out use authenticated database functions and a unique employee/date constraint.
- Payroll net salary is calculated in PostgreSQL as `basic_salary + hra + allowances - deductions`.

## Recommended demo flow

```text
Employee login
→ Check in
→ Refresh and confirm attendance persists
→ Check out
→ Submit leave
→ Admin login
→ Approve leave and update payroll
→ Employee login
→ View the approved request and updated payslip
```

## Production build

```bash
npm run build
npm start
```

For Vercel, add the same two public Supabase environment variables in Project Settings. Supabase remains the source of truth across browsers and devices.
