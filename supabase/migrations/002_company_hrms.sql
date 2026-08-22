-- Multi-company HRMS expansion. Apply after 001_dayflow_schema.sql.
create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null unique check (code ~ '^[A-Z0-9]{2,8}$'),
  logo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists companies_name_key on public.companies(lower(name));

alter table public.profiles add column if not exists company_id uuid references public.companies(id) on delete cascade;
alter table public.profiles add column if not exists login_id text;
alter table public.profiles add column if not exists must_change_password boolean not null default false;
alter table public.profiles add column if not exists manager_id uuid references public.profiles(id) on delete set null;
alter table public.profiles add column if not exists location text;
alter table public.profiles add column if not exists about text;
alter table public.profiles add column if not exists job_love text;
alter table public.profiles add column if not exists interests text;
create unique index if not exists profiles_login_id_key on public.profiles(login_id) where login_id is not null;
create index if not exists profiles_company_idx on public.profiles(company_id, role);

alter table public.attendance add column if not exists company_id uuid references public.companies(id) on delete cascade;
alter table public.attendance add column if not exists work_hours numeric(6,2) not null default 0;
alter table public.attendance add column if not exists extra_hours numeric(6,2) not null default 0;
alter table public.leave_requests add column if not exists company_id uuid references public.companies(id) on delete cascade;
alter table public.leave_requests add column if not exists attachment_path text;
alter table public.leave_requests add column if not exists number_of_days numeric(5,2);
alter table public.leave_requests drop constraint if exists leave_requests_leave_type_check;
update public.leave_requests set leave_type=case leave_type when 'Casual' then 'Paid Time Off' when 'Paid' then 'Paid Time Off' when 'Sick' then 'Sick Leave' when 'Unpaid' then 'Unpaid Leave' else leave_type end;
alter table public.leave_requests add constraint leave_requests_leave_type_check check (leave_type in ('Paid Time Off','Sick Leave','Unpaid Leave'));
alter table public.payroll add column if not exists company_id uuid references public.companies(id) on delete cascade;
alter table public.payroll add column if not exists working_days numeric(5,2) not null default 0;
alter table public.payroll add column if not exists payable_days numeric(5,2) not null default 0;
alter table public.payroll add column if not exists paid_leave numeric(5,2) not null default 0;
alter table public.payroll add column if not exists unpaid_leave numeric(5,2) not null default 0;
alter table public.payroll add column if not exists attendance_deductions numeric(12,2) not null default 0;
alter table public.payroll add column if not exists gross_salary numeric(12,2) not null default 0;

-- Preserve data from migration 001 while assigning it to an explicit tenant.
insert into public.companies(name,code) values('Dayflow Legacy Workspace','DF') on conflict(code) do nothing;
update public.profiles set company_id=(select id from public.companies where code='DF'), login_id=coalesce(login_id,employee_id) where company_id is null;
update public.attendance a set company_id=p.company_id from public.profiles p where a.employee_id=p.id and a.company_id is null;
update public.leave_requests l set company_id=p.company_id from public.profiles p where l.employee_id=p.id and l.company_id is null;
update public.payroll pr set company_id=p.company_id from public.profiles p where pr.employee_id=p.id and pr.company_id is null;
alter table public.profiles alter column company_id set not null;
alter table public.profiles alter column login_id set not null;
alter table public.attendance alter column company_id set not null;
alter table public.leave_requests alter column company_id set not null;
alter table public.payroll alter column company_id set not null;

create table if not exists public.employee_private_info (
  employee_id uuid primary key references public.profiles(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  residing_address text, nationality text, personal_email text, gender text, marital_status text,
  date_of_birth date, updated_at timestamptz not null default now()
);
create table if not exists public.employee_bank_details (
  employee_id uuid primary key references public.profiles(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade,
  account_number text, bank_name text, ifsc_code text, pan_number text, uan_number text, employee_code text,
  updated_at timestamptz not null default now()
);
create table if not exists public.skills (id uuid primary key default gen_random_uuid(), company_id uuid not null references public.companies(id) on delete cascade, name text not null, unique(company_id,name));
create table if not exists public.employee_skills (employee_id uuid references public.profiles(id) on delete cascade, skill_id uuid references public.skills(id) on delete cascade, level text, primary key(employee_id,skill_id));
create table if not exists public.certifications (id uuid primary key default gen_random_uuid(), company_id uuid not null references public.companies(id) on delete cascade, employee_id uuid not null references public.profiles(id) on delete cascade, name text not null, issuer text, issued_on date, expires_on date);

create table if not exists public.leave_types (
  id uuid primary key default gen_random_uuid(), company_id uuid not null references public.companies(id) on delete cascade,
  name text not null check (name in ('Paid Time Off','Sick Leave','Unpaid Leave')), is_paid boolean not null, requires_attachment boolean not null default false,
  unique(company_id,name)
);
create table if not exists public.leave_allocations (
  id uuid primary key default gen_random_uuid(), company_id uuid not null references public.companies(id) on delete cascade,
  employee_id uuid not null references public.profiles(id) on delete cascade, leave_type_id uuid not null references public.leave_types(id) on delete cascade,
  year integer not null check(year between 2000 and 2200), allocated numeric(5,2) not null default 0 check(allocated>=0), used numeric(5,2) not null default 0 check(used>=0 and used<=allocated),
  unique(employee_id,leave_type_id,year)
);
create table if not exists public.public_holidays (
  id uuid primary key default gen_random_uuid(), company_id uuid not null references public.companies(id) on delete cascade,
  name text not null, date date not null, description text, unique(company_id,date)
);
create table if not exists public.salary_structures (
  id uuid primary key default gen_random_uuid(), company_id uuid not null references public.companies(id) on delete cascade,
  employee_id uuid not null unique references public.profiles(id) on delete cascade, monthly_wage numeric(12,2) not null check(monthly_wage>=0),
  working_days_per_week numeric(3,1) not null default 5 check(working_days_per_week between 1 and 7), break_hours numeric(4,2) not null default 1,
  pf_employee numeric(12,2) not null default 0, pf_employer numeric(12,2) not null default 0, professional_tax numeric(12,2) not null default 0,
  updated_at timestamptz not null default now()
);
create table if not exists public.salary_components (
  id uuid primary key default gen_random_uuid(), salary_structure_id uuid not null references public.salary_structures(id) on delete cascade,
  name text not null, computation_type text not null check(computation_type in ('Fixed Amount','Percentage')), value numeric(12,2) not null check(value>=0),
  percentage_basis text check(percentage_basis in ('Wage','Basic') or percentage_basis is null), calculated_amount numeric(12,2) not null default 0 check(calculated_amount>=0), sort_order integer not null default 0
);
create table if not exists public.payroll_items (id uuid primary key default gen_random_uuid(), payroll_id uuid not null references public.payroll(id) on delete cascade, name text not null, kind text not null check(kind in ('earning','deduction')), amount numeric(12,2) not null check(amount>=0));

create table if not exists public.employee_login_sequences (
  company_id uuid not null references public.companies(id) on delete cascade, joining_year integer not null, last_serial integer not null default 0,
  primary key(company_id, joining_year)
);
create or replace function public.generate_employee_login_id(target_company uuid, first_name text, last_name text, joining_date date)
returns text language plpgsql security definer set search_path=public as $$
declare company_code text; next_serial integer; result text;
begin
  select code into company_code from companies where id=target_company;
  if company_code is null then raise exception 'Company not found'; end if;
  insert into employee_login_sequences(company_id,joining_year,last_serial) values(target_company,extract(year from joining_date)::int,1)
  on conflict(company_id,joining_year) do update set last_serial=employee_login_sequences.last_serial+1 returning last_serial into next_serial;
  result := upper(company_code || rpad(left(regexp_replace(first_name,'[^A-Za-z]','','g'),2),2,'X') || rpad(left(regexp_replace(last_name,'[^A-Za-z]','','g'),2),2,'X') || extract(year from joining_date)::int || lpad(next_serial::text,4,'0'));
  return result;
end $$;
revoke all on function public.generate_employee_login_id(uuid,text,text,date) from public, anon, authenticated;

create or replace function public.current_company_id() returns uuid language sql stable security definer set search_path=public as $$ select company_id from profiles where id=auth.uid() $$;
create or replace function public.is_admin(user_id uuid default auth.uid()) returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from profiles where id=user_id and role='admin') $$;
grant execute on function public.current_company_id() to authenticated;
grant execute on function public.generate_employee_login_id(uuid,text,text,date) to service_role;

-- Replace the single-tenant policies installed by migration 001.
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
drop policy if exists "profiles_insert_self_or_admin" on public.profiles;
drop policy if exists "profiles_update_own_or_admin" on public.profiles;
drop policy if exists "profiles_delete_admin" on public.profiles;
create policy profiles_company_read on public.profiles for select to authenticated using(company_id=public.current_company_id());
create policy profiles_company_update on public.profiles for update to authenticated using(company_id=public.current_company_id() and (id=auth.uid() or public.is_admin())) with check(company_id=public.current_company_id());
create policy profiles_company_delete on public.profiles for delete to authenticated using(company_id=public.current_company_id() and public.is_admin());

create or replace function public.protect_employee_profile_fields() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if auth.uid() is null or public.is_admin(auth.uid()) then return new; end if;
  if old.id<>new.id or old.company_id is distinct from new.company_id or old.employee_id<>new.employee_id or old.login_id is distinct from new.login_id
    or old.email<>new.email or old.role<>new.role or old.department is distinct from new.department or old.designation is distinct from new.designation
    or old.joining_date is distinct from new.joining_date or old.employment_type<>new.employment_type or old.status<>new.status
    or (old.must_change_password=false and new.must_change_password=true) then
    raise exception 'Protected employee fields cannot be changed.' using errcode='42501';
  end if;
  return new;
end $$;

do $$ declare table_name text; begin
  foreach table_name in array array['companies','employee_private_info','employee_bank_details','skills','employee_skills','certifications','leave_types','leave_allocations','public_holidays','salary_structures','salary_components','payroll_items'] loop
    execute format('alter table public.%I enable row level security',table_name);
  end loop;
end $$;
create policy company_members_read on public.companies for select to authenticated using(id=public.current_company_id());
create policy private_owner_admin on public.employee_private_info for all to authenticated using(company_id=public.current_company_id() and (employee_id=auth.uid() or public.is_admin())) with check(company_id=public.current_company_id() and (employee_id=auth.uid() or public.is_admin()));
create policy bank_owner_admin on public.employee_bank_details for all to authenticated using(company_id=public.current_company_id() and (employee_id=auth.uid() or public.is_admin())) with check(company_id=public.current_company_id() and (employee_id=auth.uid() or public.is_admin()));
create policy holidays_company_read on public.public_holidays for select to authenticated using(company_id=public.current_company_id());
create policy holidays_admin_write on public.public_holidays for all to authenticated using(company_id=public.current_company_id() and public.is_admin()) with check(company_id=public.current_company_id() and public.is_admin());
create policy leave_types_company_read on public.leave_types for select to authenticated using(company_id=public.current_company_id());
create policy allocations_owner_admin on public.leave_allocations for select to authenticated using(company_id=public.current_company_id() and (employee_id=auth.uid() or public.is_admin()));
create policy salary_owner_admin_read on public.salary_structures for select to authenticated using(company_id=public.current_company_id() and (employee_id=auth.uid() or public.is_admin()));
create policy salary_admin_write on public.salary_structures for all to authenticated using(company_id=public.current_company_id() and public.is_admin()) with check(company_id=public.current_company_id() and public.is_admin());
create policy skills_company_read on public.skills for select to authenticated using(company_id=public.current_company_id());
create policy skills_admin_write on public.skills for all to authenticated using(company_id=public.current_company_id() and public.is_admin()) with check(company_id=public.current_company_id() and public.is_admin());
create policy employee_skills_company_read on public.employee_skills for select to authenticated using(exists(select 1 from profiles p where p.id=employee_skills.employee_id and p.company_id=public.current_company_id()));
create policy certifications_company_read on public.certifications for select to authenticated using(company_id=public.current_company_id());
create policy salary_components_read on public.salary_components for select to authenticated using(exists(select 1 from salary_structures s where s.id=salary_structure_id and s.company_id=public.current_company_id() and (s.employee_id=auth.uid() or public.is_admin())));
create policy salary_components_admin_write on public.salary_components for all to authenticated using(exists(select 1 from salary_structures s where s.id=salary_structure_id and s.company_id=public.current_company_id() and public.is_admin())) with check(exists(select 1 from salary_structures s where s.id=salary_structure_id and s.company_id=public.current_company_id() and public.is_admin()));
create policy payroll_items_read on public.payroll_items for select to authenticated using(exists(select 1 from payroll p where p.id=payroll_id and p.company_id=public.current_company_id() and (p.employee_id=auth.uid() or public.is_admin())));

-- Tighten legacy business tables to company scope.
drop policy if exists "attendance_select_own_or_admin" on public.attendance;
drop policy if exists "attendance_insert_own_or_admin" on public.attendance;
drop policy if exists "attendance_update_own_or_admin" on public.attendance;
drop policy if exists "attendance_delete_admin" on public.attendance;
create policy attendance_company_read on public.attendance for select to authenticated using(company_id=public.current_company_id() and (employee_id=auth.uid() or public.is_admin()));
create policy attendance_own_insert on public.attendance for insert to authenticated with check(company_id=public.current_company_id() and employee_id=auth.uid());
create policy attendance_own_update on public.attendance for update to authenticated using(company_id=public.current_company_id() and employee_id=auth.uid()) with check(company_id=public.current_company_id() and employee_id=auth.uid());
create policy attendance_admin_manage on public.attendance for all to authenticated using(company_id=public.current_company_id() and public.is_admin()) with check(company_id=public.current_company_id() and public.is_admin());

drop policy if exists "leave_select_own_or_admin" on public.leave_requests;
drop policy if exists "leave_insert_own" on public.leave_requests;
drop policy if exists "leave_manage_admin" on public.leave_requests;
create policy leave_company_read on public.leave_requests for select to authenticated using(company_id=public.current_company_id() and (employee_id=auth.uid() or public.is_admin()));
create policy leave_own_insert on public.leave_requests for insert to authenticated with check(company_id=public.current_company_id() and employee_id=auth.uid() and status='pending');
create policy leave_admin_update on public.leave_requests for update to authenticated using(company_id=public.current_company_id() and public.is_admin()) with check(company_id=public.current_company_id() and public.is_admin());

drop policy if exists "payroll_select_own_or_admin" on public.payroll;
drop policy if exists "payroll_manage_admin" on public.payroll;
create policy payroll_company_read on public.payroll for select to authenticated using(company_id=public.current_company_id() and (employee_id=auth.uid() or public.is_admin()));
create policy payroll_admin_manage on public.payroll for all to authenticated using(company_id=public.current_company_id() and public.is_admin()) with check(company_id=public.current_company_id() and public.is_admin());

create or replace function public.fill_company_id() returns trigger language plpgsql security definer set search_path=public as $$ begin new.company_id=(select company_id from profiles where id=new.employee_id); return new; end $$;
drop trigger if exists attendance_fill_company on public.attendance; create trigger attendance_fill_company before insert on public.attendance for each row execute function public.fill_company_id();
drop trigger if exists leave_fill_company on public.leave_requests; create trigger leave_fill_company before insert on public.leave_requests for each row execute function public.fill_company_id();
drop trigger if exists payroll_fill_company on public.payroll; create trigger payroll_fill_company before insert on public.payroll for each row execute function public.fill_company_id();

create or replace function public.calculate_attendance_hours() returns trigger language plpgsql set search_path=public as $$ begin if new.check_in is not null and new.check_out is not null then new.work_hours=round((extract(epoch from(new.check_out-new.check_in))/3600)::numeric,2); new.extra_hours=greatest(new.work_hours-8,0); end if; return new; end $$;
drop trigger if exists attendance_hours on public.attendance; create trigger attendance_hours before insert or update on public.attendance for each row execute function public.calculate_attendance_hours();

create or replace function public.apply_leave_balance() returns trigger language plpgsql security definer set search_path=public as $$
declare type_id uuid; allocation_id uuid; days numeric; available numeric;
begin
  days := coalesce(new.number_of_days,(new.end_date-new.start_date)+1);
  new.number_of_days := days;
  if new.status='approved' and old.status<>'approved' and new.leave_type<>'Unpaid Leave' then
    select lt.id into type_id from leave_types lt where lt.company_id=new.company_id and lt.name=new.leave_type;
    select la.id,la.allocated-la.used into allocation_id,available from leave_allocations la where la.employee_id=new.employee_id and la.leave_type_id=type_id and la.year=extract(year from new.start_date) for update;
    if allocation_id is null or available<days then raise exception 'Insufficient leave balance.'; end if;
    update leave_allocations set used=used+days where id=allocation_id;
  elsif old.status='approved' and new.status<>'approved' and old.leave_type<>'Unpaid Leave' then
    select lt.id into type_id from leave_types lt where lt.company_id=old.company_id and lt.name=old.leave_type;
    update leave_allocations set used=greatest(used-days,0) where employee_id=old.employee_id and leave_type_id=type_id and year=extract(year from old.start_date);
  end if;
  return new;
end $$;
drop trigger if exists leave_balance_on_review on public.leave_requests; create trigger leave_balance_on_review before update of status on public.leave_requests for each row execute function public.apply_leave_balance();

create or replace function public.payable_days(target_employee uuid,target_month date) returns table(working_days numeric,payable_days numeric,paid_leave numeric,unpaid_leave numeric) language sql stable security definer set search_path=public as $$
with days as (select day::date d from generate_series(date_trunc('month',target_month),date_trunc('month',target_month)+interval '1 month'-interval '1 day',interval '1 day') day where extract(isodow from day)<6),
required as (select d from days where not exists(select 1 from public_holidays h join profiles p on p.company_id=h.company_id where p.id=target_employee and h.date=d)),
classified as (select r.d, exists(select 1 from attendance a where a.employee_id=target_employee and a.attendance_date=r.d and a.status in('present','half_day')) present,
  (select lr.leave_type from leave_requests lr where lr.employee_id=target_employee and lr.status='approved' and r.d between lr.start_date and lr.end_date limit 1) leave_type from required r)
select count(*)::numeric, count(*) filter(where present or leave_type in('Paid Time Off','Sick Leave'))::numeric,
 count(*) filter(where leave_type in('Paid Time Off','Sick Leave'))::numeric, count(*) filter(where leave_type='Unpaid Leave')::numeric from classified $$;

-- Private leave attachments bucket. Object paths must begin with company-id/user-id/.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('leave-attachments','leave-attachments',false,5242880,array['application/pdf','image/jpeg','image/png']) on conflict(id) do nothing;
create policy leave_attachment_owner_read on storage.objects for select to authenticated using(bucket_id='leave-attachments' and (storage.foldername(name))[1]=public.current_company_id()::text);
create policy leave_attachment_owner_insert on storage.objects for insert to authenticated with check(bucket_id='leave-attachments' and (storage.foldername(name))[1]=public.current_company_id()::text and (storage.foldername(name))[2]=auth.uid()::text);

grant select on public.companies, public.employee_private_info, public.employee_bank_details,
  public.skills, public.employee_skills, public.certifications,
  public.leave_types, public.leave_allocations, public.public_holidays, public.salary_structures,
  public.salary_components, public.payroll_items to authenticated;
grant insert, update, delete on public.employee_private_info, public.employee_bank_details,
  public.skills, public.employee_skills, public.certifications, public.public_holidays,
  public.salary_structures, public.salary_components, public.payroll_items to authenticated;
grant all on public.companies, public.employee_private_info, public.employee_bank_details,
  public.skills, public.employee_skills, public.certifications, public.leave_types,
  public.leave_allocations, public.public_holidays, public.salary_structures,
  public.salary_components, public.payroll_items, public.employee_login_sequences to service_role;
grant all on public.profiles, public.attendance, public.leave_requests, public.payroll to service_role;

-- Ensure check-in functions automatically inherit company_id through the trigger.
