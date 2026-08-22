# Dayflow

A responsive, browser-only HRMS demo built with Next.js, TypeScript, Tailwind CSS, and lucide-react.

## Development

```bash
git clone https://github.com/avrlx/odoo-nmit-hackathon-2026.git
cd odoo-nmit-hackathon-2026
npm install
npm run dev
```

No environment variables or external services are required. Demo data is initialized in `localStorage` on first load, and changes persist across refreshes in the same browser.

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Employee | `employee@dayflow.com` | `employee123` |
| Admin | `admin@dayflow.com` | `admin123` |

This authentication and storage model is intended only for a hackathon demonstration, not production use.

## Employee demo flow

1. Sign in with the employee demo account.
2. Review dashboard metrics and recent activity.
3. Check in and check out from Dashboard or Attendance.
4. Submit a leave request and update phone, address, or avatar from Profile.
5. Review the populated, read-only payroll history.

## Admin demo flow

1. Sign in with the admin demo account.
2. Review workforce totals and pending leave requests.
3. Approve or reject requests with an optional comment.
4. Open Employees to inspect and edit an employee record.
5. Filter attendance and create or update a payroll record.

The `/signup` route is retained as a demo-account guide; this browser-only build does not create real accounts.
