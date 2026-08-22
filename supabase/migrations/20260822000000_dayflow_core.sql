create extension if not exists "pgcrypto";

create type public.user_role as enum ('employee', 'admin');
create type public.attendance_status as enum ('present', 'absent', 'half_day', 'leave');
create type public.leave_status as enum ('pending', 'approved', 'rejected');
create type public.payment_status as enum ('pending', 'paid');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  employee_id text not null unique,
  full_name text not null,
  email text not null unique,
  role public.user_role not null default 'employee',
  department text,
  designation text,
  phone text,
  address text,
  joining_date date default current_date,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table public.attendance (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.profiles(id) on delete cascade,
  date date not null default current_date,
  check_in timestamptz,
  check_out timestamptz,
  status public.attendance_status not null default 'present',
  unique (employee_id, date)
);

create table public.leave_requests (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.profiles(id) on delete cascade,
  leave_type text not null check (leave_type in ('Casual', 'Sick', 'Paid', 'Unpaid')),
  start_date date not null,
  end_date date not null,
  reason text not null,
  status public.leave_status not null default 'pending',
  admin_comment text,
  created_at timestamptz not null default now(),
  check (end_date >= start_date)
);

create table public.payroll (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.profiles(id) on delete cascade,
  month date not null,
  basic_salary numeric(12,2) not null check (basic_salary >= 0),
  allowances numeric(12,2) not null default 0 check (allowances >= 0),
  deductions numeric(12,2) not null default 0 check (deductions >= 0),
  net_salary numeric(12,2) generated always as (basic_salary + allowances - deductions) stored,
  payment_status public.payment_status not null default 'pending',
  unique (employee_id, month)
);

create index attendance_date_idx on public.attendance(date desc);
create index attendance_employee_idx on public.attendance(employee_id, date desc);
create index leave_status_idx on public.leave_requests(status, created_at desc);
create index payroll_employee_idx on public.payroll(employee_id, month desc);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, employee_id, full_name, email, role)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'employee_id', ''), 'EMP-' || substr(new.id::text, 1, 8)),
    coalesce(nullif(new.raw_user_meta_data->>'full_name', ''), split_part(new.email, '@', 1)),
    new.email,
    case
      -- Allow a single bootstrap admin. Further admins must be promoted by an existing admin.
      when new.raw_user_meta_data->>'role' = 'admin'
        and not exists (select 1 from public.profiles where role = 'admin')
      then 'admin'::public.user_role
      else 'employee'::public.user_role
    end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.attendance_check_in()
returns public.attendance
language plpgsql
security definer
set search_path = public
as $$
declare result public.attendance;
begin
  if auth.uid() is null or public.is_admin() then raise exception 'Employee access required'; end if;
  insert into public.attendance (employee_id, date, check_in, status)
  values (auth.uid(), current_date, now(), 'present')
  returning * into result;
  return result;
exception when unique_violation then
  raise exception 'You have already checked in today';
end;
$$;

create or replace function public.attendance_check_out()
returns public.attendance
language plpgsql
security definer
set search_path = public
as $$
declare result public.attendance;
begin
  if auth.uid() is null or public.is_admin() then raise exception 'Employee access required'; end if;
  update public.attendance
  set check_out = now()
  where employee_id = auth.uid() and date = current_date and check_in is not null and check_out is null
  returning * into result;
  if result.id is null then raise exception 'No active check-in found for today'; end if;
  return result;
end;
$$;

create or replace function public.admin_update_employee(
  target_id uuid,
  new_full_name text,
  new_department text,
  new_designation text,
  new_phone text,
  new_address text,
  new_joining_date date,
  new_role public.user_role
)
returns public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare result public.profiles;
begin
  if not public.is_admin() then raise exception 'Admin access required'; end if;
  update public.profiles set
    full_name = new_full_name,
    department = nullif(new_department, ''),
    designation = nullif(new_designation, ''),
    phone = nullif(new_phone, ''),
    address = nullif(new_address, ''),
    joining_date = new_joining_date,
    role = new_role
  where id = target_id returning * into result;
  return result;
end;
$$;

alter table public.profiles enable row level security;
alter table public.attendance enable row level security;
alter table public.leave_requests enable row level security;
alter table public.payroll enable row level security;

create policy "profiles_read_self_or_admin" on public.profiles for select
  using (id = auth.uid() or public.is_admin());
create policy "profiles_update_self" on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());

create policy "attendance_read_self_or_admin" on public.attendance for select
  using (employee_id = auth.uid() or public.is_admin());
create policy "attendance_admin_insert" on public.attendance for insert
  with check (public.is_admin());
create policy "attendance_admin_update" on public.attendance for update
  using (public.is_admin()) with check (public.is_admin());

create policy "leave_read_self_or_admin" on public.leave_requests for select
  using (employee_id = auth.uid() or public.is_admin());
create policy "leave_employee_insert" on public.leave_requests for insert
  with check (employee_id = auth.uid() and status = 'pending');
create policy "leave_admin_update" on public.leave_requests for update
  using (public.is_admin()) with check (public.is_admin());

create policy "payroll_read_self_or_admin" on public.payroll for select
  using (employee_id = auth.uid() or public.is_admin());
create policy "payroll_admin_insert" on public.payroll for insert
  with check (public.is_admin());
create policy "payroll_admin_update" on public.payroll for update
  using (public.is_admin()) with check (public.is_admin());

-- Explicit Data API grants keep access correct even when project defaults are restrictive.
revoke all on table public.profiles, public.attendance, public.leave_requests, public.payroll from anon;
grant select on table public.profiles, public.attendance, public.leave_requests, public.payroll to authenticated;
grant insert on table public.attendance, public.leave_requests, public.payroll to authenticated;
grant update on table public.attendance, public.leave_requests, public.payroll to authenticated;

revoke update on table public.profiles from authenticated;
grant update (phone, address, avatar_url) on public.profiles to authenticated;

-- SECURITY DEFINER functions are private by default and exposed only as needed.
revoke execute on function public.is_admin() from public, anon;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.attendance_check_in() from public, anon;
revoke execute on function public.attendance_check_out() from public, anon;
revoke execute on function public.admin_update_employee(uuid, text, text, text, text, text, date, public.user_role) from public, anon;

grant execute on function public.is_admin() to authenticated;
grant execute on function public.attendance_check_in() to authenticated;
grant execute on function public.attendance_check_out() to authenticated;
grant execute on function public.admin_update_employee(uuid, text, text, text, text, text, date, public.user_role) to authenticated;
