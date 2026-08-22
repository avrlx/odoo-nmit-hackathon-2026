-- Restrict direct profile reads and expose only directory-safe fields to coworkers.
drop policy if exists profiles_company_read on public.profiles;
drop policy if exists profiles_self_or_admin_read on public.profiles;
create policy profiles_self_or_admin_read on public.profiles for select to authenticated
using (company_id = public.current_company_id() and (id = auth.uid() or public.is_admin()));

create or replace function public.get_company_directory()
returns table (
  id uuid, employee_id text, login_id text, company_id uuid, full_name text,
  email text, role text, department text, designation text, joining_date date,
  employment_type text, avatar_url text, status text, created_at timestamptz,
  must_change_password boolean, manager_id uuid, location text
)
language sql stable security definer set search_path = public as $$
  select p.id, p.employee_id, p.login_id, p.company_id, p.full_name,
    p.email, p.role, p.department, p.designation, p.joining_date,
    p.employment_type, p.avatar_url, p.status, p.created_at,
    false, p.manager_id, p.location
  from public.profiles p
  where auth.uid() is not null and p.company_id = public.current_company_id()
  order by p.full_name;
$$;
revoke all on function public.get_company_directory() from public, anon;
grant execute on function public.get_company_directory() to authenticated;
