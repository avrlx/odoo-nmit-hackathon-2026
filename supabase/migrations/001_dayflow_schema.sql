-- Dayflow HRMS schema, constraints, database functions, and Row Level Security.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key,
  employee_id text unique not null,
  full_name text not null,
  email text unique not null,
  role text not null check (role in ('employee', 'admin')),
  department text,
  designation text,
  phone text,
  address text,
  joining_date date,
  employment_type text not null default 'Full Time',
  avatar_url text,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.profiles(id) on delete cascade on update cascade,
  attendance_date date not null,
  check_in timestamptz,
  check_out timestamptz,
  status text not null check (status in ('present', 'absent', 'half_day', 'leave')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint attendance_employee_date_key unique (employee_id, attendance_date),
  constraint attendance_checkout_after_checkin check (check_out is null or (check_in is not null and check_out >= check_in))
);

create table if not exists public.leave_requests (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.profiles(id) on delete cascade on update cascade,
  leave_type text not null check (leave_type in ('Casual', 'Sick', 'Paid', 'Unpaid')),
  start_date date not null,
  end_date date not null,
  reason text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  admin_comment text,
  reviewed_by uuid references public.profiles(id) on delete set null on update cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint leave_request_valid_dates check (end_date >= start_date)
);

create table if not exists public.payroll (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.profiles(id) on delete cascade on update cascade,
  payroll_month date not null,
  basic_salary numeric(12, 2) not null default 0 check (basic_salary >= 0),
  hra numeric(12, 2) not null default 0 check (hra >= 0),
  allowances numeric(12, 2) not null default 0 check (allowances >= 0),
  deductions numeric(12, 2) not null default 0 check (deductions >= 0),
  net_salary numeric(12, 2) not null default 0,
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint payroll_employee_month_key unique (employee_id, payroll_month),
  constraint payroll_month_is_first_day check (extract(day from payroll_month) = 1)
);

create index if not exists profiles_role_idx on public.profiles(role);
create index if not exists profiles_department_idx on public.profiles(department);
create index if not exists attendance_date_idx on public.attendance(attendance_date desc);
create index if not exists attendance_employee_idx on public.attendance(employee_id, attendance_date desc);
create index if not exists leave_requests_employee_idx on public.leave_requests(employee_id, created_at desc);
create index if not exists leave_requests_status_idx on public.leave_requests(status, created_at desc);
create index if not exists payroll_employee_idx on public.payroll(employee_id, payroll_month desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles for each row execute function public.set_updated_at();
drop trigger if exists attendance_set_updated_at on public.attendance;
create trigger attendance_set_updated_at before update on public.attendance for each row execute function public.set_updated_at();
drop trigger if exists leave_requests_set_updated_at on public.leave_requests;
create trigger leave_requests_set_updated_at before update on public.leave_requests for each row execute function public.set_updated_at();
drop trigger if exists payroll_set_updated_at on public.payroll;
create trigger payroll_set_updated_at before update on public.payroll for each row execute function public.set_updated_at();

create or replace function public.is_admin(user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = user_id and role = 'admin'
  );
$$;

revoke all on function public.is_admin(uuid) from public;
grant execute on function public.is_admin(uuid) to authenticated;

create or replace function public.protect_employee_profile_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- SQL editor/migration work has no auth.uid(); authenticated admins are checked by profile role.
  if auth.uid() is null or public.is_admin(auth.uid()) then
    return new;
  end if;
  if old.id <> new.id
    or old.employee_id <> new.employee_id
    or old.full_name <> new.full_name
    or old.email <> new.email
    or old.role <> new.role
    or old.department is distinct from new.department
    or old.designation is distinct from new.designation
    or old.joining_date is distinct from new.joining_date
    or old.employment_type <> new.employment_type
    or old.status <> new.status then
    raise exception 'Employees may only update phone, address, and avatar URL.' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_employee_fields on public.profiles;
create trigger profiles_protect_employee_fields before update on public.profiles for each row execute function public.protect_employee_profile_fields();

create or replace function public.calculate_net_salary()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.net_salary = coalesce(new.basic_salary, 0) + coalesce(new.hra, 0) + coalesce(new.allowances, 0) - coalesce(new.deductions, 0);
  return new;
end;
$$;

drop trigger if exists payroll_calculate_net on public.payroll;
create trigger payroll_calculate_net before insert or update of basic_salary, hra, allowances, deductions on public.payroll for each row execute function public.calculate_net_salary();

alter table public.profiles enable row level security;
alter table public.attendance enable row level security;
alter table public.leave_requests enable row level security;
alter table public.payroll enable row level security;

drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
drop policy if exists "profiles_insert_self_or_admin" on public.profiles;
create policy "profiles_insert_self_or_admin" on public.profiles for insert to authenticated with check ((id = auth.uid() and role = 'employee') or public.is_admin());
drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_own_or_admin" on public.profiles for update to authenticated using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());
drop policy if exists "profiles_delete_admin" on public.profiles;
create policy "profiles_delete_admin" on public.profiles for delete to authenticated using (public.is_admin());

drop policy if exists "attendance_select_own_or_admin" on public.attendance;
create policy "attendance_select_own_or_admin" on public.attendance for select to authenticated using (employee_id = auth.uid() or public.is_admin());
drop policy if exists "attendance_insert_own_or_admin" on public.attendance;
create policy "attendance_insert_own_or_admin" on public.attendance for insert to authenticated with check (employee_id = auth.uid() or public.is_admin());
drop policy if exists "attendance_update_own_or_admin" on public.attendance;
create policy "attendance_update_own_or_admin" on public.attendance for update to authenticated using (employee_id = auth.uid() or public.is_admin()) with check (employee_id = auth.uid() or public.is_admin());
drop policy if exists "attendance_delete_admin" on public.attendance;
create policy "attendance_delete_admin" on public.attendance for delete to authenticated using (public.is_admin());

drop policy if exists "leave_select_own_or_admin" on public.leave_requests;
create policy "leave_select_own_or_admin" on public.leave_requests for select to authenticated using (employee_id = auth.uid() or public.is_admin());
drop policy if exists "leave_insert_own" on public.leave_requests;
create policy "leave_insert_own" on public.leave_requests for insert to authenticated with check (employee_id = auth.uid() and status = 'pending' and reviewed_by is null);
drop policy if exists "leave_manage_admin" on public.leave_requests;
create policy "leave_manage_admin" on public.leave_requests for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "payroll_select_own_or_admin" on public.payroll;
create policy "payroll_select_own_or_admin" on public.payroll for select to authenticated using (employee_id = auth.uid() or public.is_admin());
drop policy if exists "payroll_manage_admin" on public.payroll;
create policy "payroll_manage_admin" on public.payroll for all to authenticated using (public.is_admin()) with check (public.is_admin());

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.attendance to authenticated;
grant select, insert, update, delete on public.leave_requests to authenticated;
grant select, insert, update, delete on public.payroll to authenticated;

create or replace function public.check_in_today()
returns public.attendance
language plpgsql
security invoker
set search_path = public
as $$
declare
  result public.attendance;
begin
  if auth.uid() is null then raise exception 'Authentication required.' using errcode = '42501'; end if;
  insert into public.attendance (employee_id, attendance_date, check_in, status)
  values (auth.uid(), current_date, now(), 'present')
  on conflict (employee_id, attendance_date) do nothing
  returning * into result;
  if result.id is null then raise exception 'You have already checked in today.' using errcode = 'P0001'; end if;
  return result;
end;
$$;

create or replace function public.check_out_today()
returns public.attendance
language plpgsql
security invoker
set search_path = public
as $$
declare
  result public.attendance;
begin
  if auth.uid() is null then raise exception 'Authentication required.' using errcode = '42501'; end if;
  select * into result from public.attendance where employee_id = auth.uid() and attendance_date = current_date;
  if result.id is null or result.check_in is null then raise exception 'Check in before checking out.' using errcode = 'P0001'; end if;
  if result.check_out is not null then raise exception 'You have already checked out today.' using errcode = 'P0001'; end if;
  update public.attendance set check_out = now() where id = result.id returning * into result;
  return result;
end;
$$;

revoke all on function public.check_in_today() from public;
revoke all on function public.check_out_today() from public;
grant execute on function public.check_in_today() to authenticated;
grant execute on function public.check_out_today() to authenticated;
