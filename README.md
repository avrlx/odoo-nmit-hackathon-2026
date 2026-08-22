# Dayflow

Dayflow is a polished, browser-only Human Resource Management System created for a hackathon demo. It provides connected employee and HR workspaces for attendance, leave, people, profiles, and payroll—without requiring a database or cloud configuration.

## Features

### Employee workspace

- Editorial Home dashboard with a live workday pulse
- Check-in, check-out, attendance history, and monthly status map
- Leave balances, request submission, history, and HR comments
- Employee identity profile with editable contact information
- Read-only payslip and salary history

### Admin workspace

- Workforce Today operational overview
- Searchable, filterable people directory and employee editing
- Team attendance overview with employee/date filtering
- Leave approval and rejection with optional comments
- Payroll creation, recalculation, status updates, and published records

## Tech stack

- Next.js App Router
- React and TypeScript
- Tailwind CSS
- lucide-react
- Browser `localStorage` for demo persistence

## Requirements

- Node.js 22 LTS recommended
- npm 10 or newer

## Installation

```bash
git clone https://github.com/avrlx/odoo-nmit-hackathon-2026.git
cd odoo-nmit-hackathon-2026
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

No database setup is required. No `.env` file is required. Demo data is initialized once and stored locally in the browser using `localStorage`. Different browsers, profiles, and devices therefore have independent demo data.

## Demo credentials

### Employee

```text
employee@dayflow.com
employee123
```

### Admin

```text
admin@dayflow.com
admin123
```

These credentials are intentionally public demo data. This local authentication model is for hackathon demonstration only and is not production security.

## Recommended demo flow

```text
Employee login
→ Check in
→ Apply for leave
→ Logout
→ Admin login
→ Approve the leave request
→ Update payroll or employee details
→ Logout
→ Employee login
→ View the approved request and updated information
```

Use **Reset demo data** on the Employee Profile page to restore the original seed dataset after a presentation.

## Production build

```bash
npm run build
npm start
```

The application is ready for static/client-side deployment on Vercel. Browser storage is intentional: it persists on the same browser but does not synchronize between users or devices.
