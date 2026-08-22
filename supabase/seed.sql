-- Replace the two DEMO_* UUID constants after creating the Auth users, or run
-- the linking statements documented in README after this seed has completed.
insert into public.profiles (id, employee_id, full_name, email, role, department, designation, phone, address, joining_date, employment_type, status)
values
  ('10000000-0000-4000-8000-000000000001', 'ADM-001', 'Priya Sharma', 'admin@dayflow.com', 'admin', 'HR', 'HR Administrator', '+91 98765 40001', 'Indiranagar, Bengaluru', '2022-04-11', 'Full Time', 'active'),
  ('10000000-0000-4000-8000-000000000002', 'EMP-001', 'Aviral Singh', 'employee@dayflow.com', 'employee', 'Engineering', 'Product Engineer', '+91 98765 41001', 'Koramangala, Bengaluru', '2024-01-15', 'Full Time', 'active'),
  ('10000000-0000-4000-8000-000000000003', 'EMP-002', 'Meera Kapoor', 'meera@dayflow.com', 'employee', 'Design', 'Product Designer', '+91 98765 41002', 'HSR Layout, Bengaluru', '2023-08-07', 'Full Time', 'active'),
  ('10000000-0000-4000-8000-000000000004', 'EMP-003', 'Rohan Das', 'rohan@dayflow.com', 'employee', 'Engineering', 'Frontend Engineer', '+91 98765 41003', 'Whitefield, Bengaluru', '2023-11-20', 'Full Time', 'active'),
  ('10000000-0000-4000-8000-000000000005', 'EMP-004', 'Sara Khan', 'sara@dayflow.com', 'employee', 'Marketing', 'Marketing Lead', '+91 98765 41004', 'Jayanagar, Bengaluru', '2022-09-12', 'Full Time', 'active'),
  ('10000000-0000-4000-8000-000000000006', 'EMP-005', 'Nisha Verma', 'nisha@dayflow.com', 'employee', 'Finance', 'Finance Analyst', '+91 98765 41006', 'Bellandur, Bengaluru', '2023-05-22', 'Full Time', 'active'),
  ('10000000-0000-4000-8000-000000000007', 'EMP-006', 'Arjun Rao', 'arjun@dayflow.com', 'employee', 'Operations', 'Operations Manager', '+91 98765 41007', 'Malleshwaram, Bengaluru', '2021-12-01', 'Full Time', 'active')
on conflict (email) do update set employee_id = excluded.employee_id, full_name = excluded.full_name, role = excluded.role, department = excluded.department, designation = excluded.designation, phone = excluded.phone, address = excluded.address, joining_date = excluded.joining_date, employment_type = excluded.employment_type, status = excluded.status;

insert into public.attendance (employee_id, attendance_date, check_in, check_out, status)
values
  ((select id from public.profiles where email = 'employee@dayflow.com'), current_date - 1, (current_date - 1)::timestamptz + interval '9 hours 4 minutes', (current_date - 1)::timestamptz + interval '17 hours 42 minutes', 'present'),
  ((select id from public.profiles where email = 'employee@dayflow.com'), current_date - 2, (current_date - 2)::timestamptz + interval '9 hours 8 minutes', (current_date - 2)::timestamptz + interval '17 hours 28 minutes', 'present'),
  ((select id from public.profiles where email = 'employee@dayflow.com'), current_date - 3, null, null, 'half_day'),
  ((select id from public.profiles where email = 'employee@dayflow.com'), current_date - 4, null, null, 'leave'),
  ((select id from public.profiles where email = 'meera@dayflow.com'), current_date, current_date::timestamptz + interval '9 hours 12 minutes', null, 'present'),
  ((select id from public.profiles where email = 'rohan@dayflow.com'), current_date, current_date::timestamptz + interval '8 hours 56 minutes', null, 'present'),
  ((select id from public.profiles where email = 'sara@dayflow.com'), current_date, null, null, 'leave'),
  ((select id from public.profiles where email = 'nisha@dayflow.com'), current_date, current_date::timestamptz + interval '9 hours 18 minutes', null, 'present'),
  ((select id from public.profiles where email = 'arjun@dayflow.com'), current_date, current_date::timestamptz + interval '8 hours 48 minutes', null, 'present')
on conflict (employee_id, attendance_date) do update set check_in = excluded.check_in, check_out = excluded.check_out, status = excluded.status;

insert into public.leave_requests (id, employee_id, leave_type, start_date, end_date, reason, status, admin_comment, reviewed_by, created_at)
values
  ('20000000-0000-4000-8000-000000000001', (select id from public.profiles where email = 'employee@dayflow.com'), 'Casual', current_date + 6, current_date + 6, 'Personal appointment', 'pending', null, null, now() - interval '1 day'),
  ('20000000-0000-4000-8000-000000000002', (select id from public.profiles where email = 'employee@dayflow.com'), 'Sick', current_date - 12, current_date - 11, 'Recovering from seasonal flu', 'approved', 'Take care and recover well.', (select id from public.profiles where email = 'admin@dayflow.com'), now() - interval '14 days'),
  ('20000000-0000-4000-8000-000000000003', (select id from public.profiles where email = 'meera@dayflow.com'), 'Paid', current_date + 8, current_date + 10, 'Family celebration out of town', 'pending', null, null, now() - interval '2 days'),
  ('20000000-0000-4000-8000-000000000004', (select id from public.profiles where email = 'sara@dayflow.com'), 'Unpaid', current_date + 12, current_date + 14, 'Personal travel', 'rejected', 'Campaign launch coverage is required.', (select id from public.profiles where email = 'admin@dayflow.com'), now() - interval '5 days')
on conflict (id) do update set leave_type = excluded.leave_type, start_date = excluded.start_date, end_date = excluded.end_date, reason = excluded.reason, status = excluded.status, admin_comment = excluded.admin_comment, reviewed_by = excluded.reviewed_by;

insert into public.payroll (employee_id, payroll_month, basic_salary, hra, allowances, deductions, payment_status)
values
  ((select id from public.profiles where email = 'employee@dayflow.com'), date_trunc('month', current_date)::date, 85000, 12000, 3500, 6500, 'pending'),
  ((select id from public.profiles where email = 'employee@dayflow.com'), (date_trunc('month', current_date) - interval '1 month')::date, 85000, 12000, 3500, 6500, 'paid'),
  ((select id from public.profiles where email = 'meera@dayflow.com'), date_trunc('month', current_date)::date, 78000, 10000, 2500, 5800, 'pending'),
  ((select id from public.profiles where email = 'rohan@dayflow.com'), date_trunc('month', current_date)::date, 82000, 11000, 3000, 6100, 'pending'),
  ((select id from public.profiles where email = 'sara@dayflow.com'), date_trunc('month', current_date)::date, 92000, 14000, 3000, 7200, 'pending'),
  ((select id from public.profiles where email = 'nisha@dayflow.com'), date_trunc('month', current_date)::date, 76000, 9000, 2500, 5900, 'pending'),
  ((select id from public.profiles where email = 'arjun@dayflow.com'), date_trunc('month', current_date)::date, 105000, 16000, 4000, 8200, 'pending')
on conflict (employee_id, payroll_month) do update set basic_salary = excluded.basic_salary, hra = excluded.hra, allowances = excluded.allowances, deductions = excluded.deductions, payment_status = excluded.payment_status;
