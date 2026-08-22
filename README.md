# StaffGrid HRMS

StaffGrid is a multi-company HR workspace built with Next.js, TypeScript, Tailwind CSS, and Supabase. Supabase Auth and Postgres are the source of truth for employee profiles, attendance, leave, and payroll; browser storage is used only for UI preferences such as theme.

## Local setup

Requirements: Node.js 22 and npm 10+.

```bash
git clone https://github.com/avrlx/odoo-nmit-hackathon-2026.git
cd odoo-nmit-hackathon-2026
npm ci
```

1. Create a Supabase project.
2. Copy `.env.example` to `.env.local` and fill in:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

`SUPABASE_SERVICE_ROLE_KEY` is server-only. Never prefix it with `NEXT_PUBLIC_`, expose it to browser code, or commit `.env.local`.

3. Apply every file in `supabase/migrations` in numeric order using the Supabase SQL editor or CLI. Migration 002 creates the private `leave-attachments` Storage bucket, while migrations 003 and 004 restrict the employee directory, expose leave balances safely, and harden attendance writes.
4. Either create a real company at `/signup`, or seed the demo workspace. The seed script creates real Auth identities and requires passwords to be supplied at runtime:

```bash
DEMO_ADMIN_PASSWORD='choose-a-strong-password' \
DEMO_EMPLOYEE_PASSWORD='choose-another-strong-password' \
npm run seed
```

Seeded login identifiers are `OIADMIN0001` (admin), `OIJODO20220001` (employee), and `OIMESI20230001` (employee). Their passwords are the values you supplied; no plaintext password is stored in SQL or the repository.

5. Start the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Authentication workflow

- `/signup` creates a company and its first administrator using real Supabase Auth.
- Administrators create employees from People → New employee. StaffGrid generates the Login ID and a temporary password, which is displayed once and never stored in Postgres.
- Employees can sign in with Login ID or email and must replace the temporary password before accessing protected pages.
- The login page links to password recovery; Supabase must allow `https://your-domain/auth/callback` as an Auth redirect URL.
- Row Level Security scopes every business query to the signed-in user's company and restricts private, salary, attendance, leave, and payroll records by role.

## Validation and production

```bash
npm run lint
npm run build
npm start
```

For Vercel, add all three Supabase variables in Project Settings → Environment Variables for Preview and Production. Keep the service-role key server-only. Set Supabase Auth's Site URL to the production domain and add `https://your-domain/auth/callback` to its redirect allowlist. Apply migrations to the production Supabase project before deploying and use distinct strong seed passwords if demo data is needed.
