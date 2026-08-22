# Dayflow — Human Resource Management System

Every workday, perfectly aligned.

Dayflow is a modern, multi-company HRMS built for the **Odoo × NMIT Hackathon 2026**. It brings employee records, attendance, leave, payroll, and HR administration into one responsive workspace backed by Supabase.

**[Open the Live Demo](https://odoo-nmit-hackathon-2026-ten.vercel.app/login)**

**[View the GitHub Repository](https://github.com/avrlx/odoo-nmit-hackathon-2026)**

## Problem

HR teams often work across fragmented employee records, manual attendance, slow leave approvals, disconnected payroll data, and repetitive administrative tasks. Employees also lack one reliable place to view their work information and requests.

## Solution

Dayflow combines employee management, attendance, leave and time off, profiles, payroll, authentication, and HR/Admin operations in one role-aware workspace. Employees can manage their day-to-day workflows while administrators retain the controls needed to manage their company.

## Features

### Employee

- Searchable company employee directory with live work status
- Employee profile with editable personal fields
- Check In and Check Out with attendance history
- Leave requests, status tracking, and leave balances
- Read-only payroll records
- Light, Dark, and System themes
- Responsive desktop, tablet, and mobile navigation

### Admin / HR

- Workforce overview with attendance and pending leave summaries
- Employee directory, employee details, and employee creation
- Generated employee Login IDs and temporary credentials
- Company attendance overview
- Leave approval or rejection with review comments
- Payroll creation and payment status management
- Editable Admin profile
- Role-based Admin access and protected routes

## Core Workflow

```text
Employee Login
      ↓
Check In
      ↓
View Attendance
      ↓
Request Leave
      ↓
Admin Reviews Request
      ↓
Approve / Reject
      ↓
Employee Sees Updated Status
      ↓
View Payroll
```

## Authentication

Dayflow uses Supabase Auth with persistent sessions and separate Employee and Admin experiences. Protected routes enforce role-aware navigation, while Row Level Security controls access to company and employee data.

- Users can sign in with a work email or generated employee Login ID.
- New employees receive a temporary password and must change it on first sign-in.
- Password recovery uses a Supabase email callback flow.
- Company signup creates the first Admin account and matching company profile.
- Privileged employee creation is handled by a server-side API route.

## Tech Stack

| Area | Technology |
|---|---|
| Frontend | Next.js |
| UI | React + TypeScript |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Theme | next-themes |
| Backend | Supabase |
| Database | PostgreSQL |
| Authentication | Supabase Auth |
| Deployment | Vercel |

## Project Structure

```text
src/
├── app/
│   ├── admin/
│   ├── api/
│   ├── attendance/
│   ├── auth/
│   ├── dashboard/
│   ├── employees/
│   ├── leave/
│   ├── login/
│   ├── payroll/
│   ├── profile/
│   └── signup/
├── components/
└── lib/

supabase/
├── migrations/
└── seed.sql

scripts/
└── seed.mjs
```

## Local Setup

Requirements: Node.js 22 and npm 10 or newer.

```bash
git clone https://github.com/avrlx/odoo-nmit-hackathon-2026.git
cd odoo-nmit-hackathon-2026
npm ci
```

Copy `.env.example` to `.env.local` and configure:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

`SUPABASE_SERVICE_ROLE_KEY` is server-only. Never expose it through a `NEXT_PUBLIC_` variable or commit it to the repository.

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Database Setup

Apply the SQL files in [`supabase/migrations`](supabase/migrations) in numeric order. The migrations create the HR data model, database functions, triggers, private leave-attachment storage policies, and Row Level Security policies.

To create the optional demo workspace, provide strong runtime-only passwords and run:

```bash
DEMO_ADMIN_PASSWORD='choose-a-strong-password' \
DEMO_EMPLOYEE_PASSWORD='choose-another-strong-password' \
npm run seed
```

The passwords are used to create Supabase Auth users and are not stored in SQL or source control.

## Main Routes

### Authentication

```text
/login
/signup
/forgot-password
/reset-password
/change-password
/auth/callback
```

### Employee

```text
/dashboard
/employees
/employees/[id]
/attendance
/leave
/payroll
/profile
```

### Admin / HR

```text
/admin
/admin/employees
/admin/employees/new
/admin/employees/[id]
/admin/attendance
/admin/leave
/admin/payroll
/admin/profile
```

## Dark Mode

Dayflow supports **Light**, **Dark**, and **System** appearance modes through `next-themes`. Theme preference persists in the browser and is available from the authenticated profile menu.

## Security

- Supabase Row Level Security scopes records to the authenticated company.
- Employees can access their own private, attendance, leave, and payroll records.
- The shared directory exposes only safe workplace fields.
- Leave review, employee creation, and payroll management are restricted to Admins.
- The service-role credential is imported only by server-side code.
- Attendance writes use guarded database functions to prevent duplicate or arbitrary entries.

## Deployment

### Live Application

[https://odoo-nmit-hackathon-2026-ten.vercel.app/login](https://odoo-nmit-hackathon-2026-ten.vercel.app/login)

The Next.js application is deployed on Vercel, while Supabase provides PostgreSQL, authentication, storage, and server-side data services.

Configure these Vercel environment variables for Production and Preview:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

In Supabase Authentication URL Configuration, set the production domain as the Site URL and allow the application's `/auth/callback` URL. Keep the localhost callback enabled for local development.

Validate a production build locally with:

```bash
npm run lint
npm run build
npm start
```

## Odoo × NMIT Hackathon 2026

Dayflow was created to demonstrate a practical HR workflow with separate Employee and HR/Admin experiences. The project focuses on everyday operations: secure access, employee information, attendance, leave decisions, and payroll visibility.

## Contributors

Dayflow was built collaboratively for the **Odoo × NMIT Hackathon 2026**.

| Contributor | Role | GitHub |
|---|---|---|
| Aviral Singh | Contributor | [@avrlx](https://github.com/avrlx) |
| Priyanshu Singh | Contributor | [@priyanshu04295-glitch](https://github.com/priyanshu04295-glitch) |
| itstheharshit | Contributor | [@itstheharshit](https://github.com/itstheharshit) |
| AviralPandey1606 | Contributor | [@AviralPandey1606](https://github.com/AviralPandey1606) |

### Team Contributions

- **Aviral Singh** — core HRMS implementation, Supabase integration, authentication, project integration, and production readiness
- **Priyanshu Singh** — Admin dashboard interactions, header behavior, and navigation refinements
- **itstheharshit** — Admin profile functionality and dashboard data refinements
- **AviralPandey1606** — dark mode, Admin profile work, and visual identity updates

### Built With Teamwork

This project was developed collaboratively during the Odoo × NMIT Hackathon 2026, with contributors working across frontend development, HR workflows, database integration, testing, and product refinement.

## Live Demo

https://odoo-nmit-hackathon-2026-ten.vercel.app/login

## Repository

https://github.com/avrlx/odoo-nmit-hackathon-2026

---

**Dayflow — Every workday, perfectly aligned.**
