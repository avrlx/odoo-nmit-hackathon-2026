-- Final production hardening: safe directory status, server-controlled attendance,
-- and tenant-scoped leave balances.

drop function if exists public.get_company_directory();
create function public.get_company_directory()
returns table (
  id uuid, employee_id text, login_id text, company_id uuid, full_name text,
  email text, role text, department text, designation text, joining_date date,
  employment_type text, avatar_url text, status text, created_at timestamptz,
  must_change_password boolean, manager_id uuid, location text, work_status text
)
language sql stable security definer set search_path = public as $$
  select p.id, p.employee_id, p.login_id, p.company_id, p.full_name,
    p.email, p.role, p.department, p.designation, p.joining_date,
    p.employment_type, p.avatar_url, p.status, p.created_at,
    false, p.manager_id, p.location,
    case
      when exists (
        select 1 from public.leave_requests lr
        where lr.employee_id = p.id and lr.status = 'approved'
          and (now() at time zone 'Asia/Kolkata')::date between lr.start_date and lr.end_date
      ) then 'On Leave'
      when exists (
        select 1 from public.attendance a
        where a.employee_id = p.id
          and a.attendance_date = (now() at time zone 'Asia/Kolkata')::date
          and a.status in ('present', 'half_day')
      ) then 'Present'
      else 'Absent'
    end
  from public.profiles p
  where auth.uid() is not null and p.company_id = public.current_company_id()
  order by p.full_name;
$$;
revoke all on function public.get_company_directory() from public, anon;
grant execute on function public.get_company_directory() to authenticated;

create or replace function public.get_my_leave_balances()
returns table (name text, allocated numeric, used numeric, available numeric)
language sql stable security definer set search_path = public as $$
  select lt.name, la.allocated, la.used, la.allocated - la.used
  from public.leave_allocations la
  join public.leave_types lt on lt.id = la.leave_type_id
  where auth.uid() is not null
    and la.employee_id = auth.uid()
    and la.company_id = public.current_company_id()
    and la.year = extract(year from (now() at time zone 'Asia/Kolkata'))::integer
  order by lt.name;
$$;
revoke all on function public.get_my_leave_balances() from public, anon;
grant execute on function public.get_my_leave_balances() to authenticated;

-- Employees must use these guarded functions instead of editing time records.
revoke insert, update, delete on public.attendance from authenticated;

create or replace function public.check_in_today()
returns public.attendance
language plpgsql security definer set search_path = public as $$
declare result public.attendance;
begin
  if auth.uid() is null then
    raise exception 'Authentication required.' using errcode = '42501';
  end if;
  insert into public.attendance (employee_id, attendance_date, check_in, status)
  values (auth.uid(), (now() at time zone 'Asia/Kolkata')::date, now(), 'present')
  on conflict (employee_id, attendance_date) do nothing
  returning * into result;
  if result.id is null then
    raise exception 'You have already checked in today.' using errcode = 'P0001';
  end if;
  return result;
end;
$$;

create or replace function public.check_out_today()
returns public.attendance
language plpgsql security definer set search_path = public as $$
declare result public.attendance;
begin
  if auth.uid() is null then
    raise exception 'Authentication required.' using errcode = '42501';
  end if;
  select * into result
  from public.attendance
  where employee_id = auth.uid()
    and attendance_date = (now() at time zone 'Asia/Kolkata')::date;
  if result.id is null or result.check_in is null then
    raise exception 'Check in before checking out.' using errcode = 'P0001';
  end if;
  if result.check_out is not null then
    raise exception 'You have already checked out today.' using errcode = 'P0001';
  end if;
  update public.attendance set check_out = now() where id = result.id returning * into result;
  return result;
end;
$$;
revoke all on function public.check_in_today() from public, anon;
revoke all on function public.check_out_today() from public, anon;
grant execute on function public.check_in_today() to authenticated;
grant execute on function public.check_out_today() to authenticated;

alter table public.payroll drop constraint if exists payroll_net_nonnegative;
alter table public.payroll add constraint payroll_net_nonnegative check (net_salary >= 0) not valid;
alter table public.payroll validate constraint payroll_net_nonnegative;
