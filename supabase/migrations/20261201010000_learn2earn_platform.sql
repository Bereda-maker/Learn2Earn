create extension if not exists pgcrypto with schema extensions;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  display_name text not null check (char_length(display_name) between 2 and 120),
  role text not null default 'STUDENT' check (role in ('STUDENT','TEACHER','PARENT','ADMIN')),
  school text,
  grade smallint check (grade is null or grade in (7,8,9)),
  plan text not null default 'FREE' check (plan in ('FREE','STUDENT','SCHOOL')),
  active boolean not null default true,
  guardian_email text,
  parental_consent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.teacher_students (
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (teacher_id, student_id),
  check (teacher_id <> student_id)
);

create table if not exists public.parent_students (
  parent_id uuid not null references public.profiles(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  relationship text not null default 'parent' check (char_length(relationship) between 2 and 40),
  created_at timestamptz not null default now(),
  primary key (parent_id, student_id),
  check (parent_id <> student_id)
);

create table if not exists public.user_invites (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  display_name text not null,
  role text not null check (role in ('STUDENT','TEACHER','PARENT','ADMIN')),
  school text,
  grade smallint check (grade is null or grade in (7,8,9)),
  teacher_id uuid references public.profiles(id) on delete set null,
  linked_student_id uuid references public.profiles(id) on delete set null,
  token_hash text not null unique,
  invited_by uuid not null references public.profiles(id),
  status text not null default 'PENDING' check (status in ('PENDING','ACCEPTED','REVOKED')),
  expires_at timestamptz not null default now() + interval '7 days',
  accepted_user_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.account_state (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object'),
  updated_at timestamptz not null default now()
);

create table if not exists public.lesson_content (
  id text primary key,
  payload jsonb not null check (jsonb_typeof(payload) = 'object'),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id text primary key check (id = 'main'),
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object'),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_state (
  id text primary key check (id = 'main'),
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object'),
  updated_at timestamptz not null default now()
);

create table if not exists public.support_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) <= 254),
  message text not null check (char_length(message) between 10 and 5000),
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists account_state_updated_at_idx on public.account_state (updated_at desc);
create index if not exists invites_email_status_idx on public.user_invites (lower(email), status);
create index if not exists teacher_students_student_idx on public.teacher_students (student_id);
create index if not exists parent_students_student_idx on public.parent_students (student_id);

create or replace function public.current_app_role()
returns text
language sql stable security definer
set search_path = ''
as $$
  select p.role from public.profiles p where p.id = (select auth.uid()) and p.active = true
$$;

create or replace function public.current_app_active()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select coalesce((select p.active from public.profiles p where p.id = (select auth.uid())), false)
$$;

create or replace function public.is_teacher_of(target_student uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.teacher_students ts
    where ts.teacher_id = (select auth.uid()) and ts.student_id = target_student
  )
$$;

create or replace function public.is_parent_of(target_student uuid)
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.parent_students ps
    where ps.parent_id = (select auth.uid()) and ps.student_id = target_student
  )
$$;

revoke all on function public.current_app_role() from public;
revoke all on function public.current_app_active() from public;
revoke all on function public.is_teacher_of(uuid) from public;
revoke all on function public.is_parent_of(uuid) from public;
grant execute on function public.current_app_role() to authenticated;
grant execute on function public.current_app_active() to authenticated;
grant execute on function public.is_teacher_of(uuid) to authenticated;
grant execute on function public.is_parent_of(uuid) to authenticated;

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare
  invite public.user_invites%rowtype;
  raw_token text;
  invite_found boolean := false;
  new_role text := 'STUDENT';
  new_name text;
  new_school text;
  new_grade smallint;
  guardian text;
  consent_at timestamptz;
begin
  raw_token := new.raw_user_meta_data ->> 'invite_token';
  if raw_token is not null and length(raw_token) >= 32 then
    select * into invite
      from public.user_invites i
      where i.token_hash = encode(extensions.digest(raw_token, 'sha256'), 'hex')
        and lower(i.email) = lower(new.email)
        and i.status = 'PENDING'
        and i.expires_at > now()
      for update;
    invite_found := found;
  end if;

  if invite_found then
    new_role := invite.role;
    new_name := invite.display_name;
    new_school := invite.school;
    new_grade := invite.grade;
    if new_role = 'STUDENT' then
      if coalesce(new.raw_user_meta_data ->> 'parental_consent', 'false') <> 'true' then
        raise exception 'A parent or guardian must confirm consent before this learner account can be created.';
      end if;
      guardian := nullif(lower(trim(new.raw_user_meta_data ->> 'guardian_email')), '');
      if guardian is null or position('@' in guardian) < 2 then
        raise exception 'A parent or guardian email is required for a learner account.';
      end if;
      consent_at := now();
    end if;
  else
    if raw_token is not null then
      raise exception 'This invitation is invalid, expired, revoked, or belongs to another email address.';
    end if;
    if coalesce(new.raw_user_meta_data ->> 'parental_consent', 'false') <> 'true' then
      raise exception 'A parent or guardian must confirm consent before this learner account can be created.';
    end if;
    new_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1));
    new_school := nullif(trim(new.raw_user_meta_data ->> 'school'), '');
    if coalesce(new.raw_user_meta_data ->> 'grade', '') ~ '^(7|8|9)$' then
      new_grade := (new.raw_user_meta_data ->> 'grade')::smallint;
    end if;
    guardian := nullif(lower(trim(new.raw_user_meta_data ->> 'guardian_email')), '');
    if guardian is null or position('@' in guardian) < 2 then
      raise exception 'A parent or guardian email is required for a learner account.';
    end if;
    consent_at := now();
  end if;

  insert into public.profiles (id, email, display_name, role, school, grade, guardian_email, parental_consent_at)
  values (new.id, lower(new.email), new_name, new_role, new_school, new_grade, guardian, consent_at);
  insert into public.account_state (user_id, data) values (new.id, '{}'::jsonb);

  if invite_found then
    update public.user_invites set status = 'ACCEPTED', accepted_user_id = new.id where id = invite.id;
    if new_role = 'STUDENT' and invite.teacher_id is not null then
      insert into public.teacher_students (teacher_id, student_id) values (invite.teacher_id, new.id)
      on conflict do nothing;
    end if;
    if new_role = 'PARENT' and invite.linked_student_id is not null then
      insert into public.parent_students (parent_id, student_id) values (new.id, invite.linked_student_id)
      on conflict do nothing;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_learn2earn on auth.users;
create trigger on_auth_user_created_learn2earn
after insert on auth.users
for each row execute function public.handle_new_auth_user();

alter table public.profiles enable row level security;
alter table public.teacher_students enable row level security;
alter table public.parent_students enable row level security;
alter table public.user_invites enable row level security;
alter table public.account_state enable row level security;
alter table public.lesson_content enable row level security;
alter table public.site_settings enable row level security;
alter table public.admin_state enable row level security;
alter table public.support_messages enable row level security;

create policy profiles_read_self_or_assigned on public.profiles
for select to authenticated
using (
  id = (select auth.uid())
  or (select public.current_app_role()) = 'ADMIN'
  or (select public.is_teacher_of(id))
  or (select public.is_parent_of(id))
);
create policy profiles_update_self_or_admin on public.profiles
for update to authenticated
using (id = (select auth.uid()) or (select public.current_app_role()) = 'ADMIN')
with check (
  (select public.current_app_role()) = 'ADMIN'
  or (
    id = (select auth.uid())
    and role = (select public.current_app_role())
    and active = (select public.current_app_active())
  )
);
grant select, update on public.profiles to authenticated;

create policy teacher_students_read_related on public.teacher_students
for select to authenticated
using (teacher_id = (select auth.uid()) or student_id = (select auth.uid()) or (select public.current_app_role()) = 'ADMIN');
create policy teacher_students_admin_manage on public.teacher_students
for all to authenticated
using ((select public.current_app_role()) = 'ADMIN')
with check ((select public.current_app_role()) = 'ADMIN');
grant select, insert, update, delete on public.teacher_students to authenticated;

create policy parent_students_read_related on public.parent_students
for select to authenticated
using (parent_id = (select auth.uid()) or student_id = (select auth.uid()) or (select public.current_app_role()) = 'ADMIN');
create policy parent_students_admin_manage on public.parent_students
for all to authenticated
using ((select public.current_app_role()) = 'ADMIN')
with check ((select public.current_app_role()) = 'ADMIN');
grant select, insert, update, delete on public.parent_students to authenticated;

create policy invites_admin_only on public.user_invites
for all to authenticated
using ((select public.current_app_role()) = 'ADMIN')
with check ((select public.current_app_role()) = 'ADMIN');
grant select, insert, update, delete on public.user_invites to authenticated;

create policy account_state_read_owner_or_linked_staff on public.account_state
for select to authenticated
using (
  user_id = (select auth.uid())
  or (select public.current_app_role()) = 'ADMIN'
  or (select public.is_teacher_of(user_id))
  or (select public.is_parent_of(user_id))
);
create policy account_state_insert_owner on public.account_state
for insert to authenticated
with check (user_id = (select auth.uid()));
create policy account_state_update_owner_staff_admin on public.account_state
for update to authenticated
using (
  user_id = (select auth.uid())
  or (select public.current_app_role()) = 'ADMIN'
  or (select public.is_teacher_of(user_id))
)
with check (
  user_id = (select auth.uid())
  or (select public.current_app_role()) = 'ADMIN'
  or (select public.is_teacher_of(user_id))
);
grant select, insert, update on public.account_state to authenticated;

create policy lessons_read_authenticated on public.lesson_content
for select to authenticated using (true);
create policy lessons_admin_manage on public.lesson_content
for all to authenticated
using ((select public.current_app_role()) = 'ADMIN')
with check ((select public.current_app_role()) = 'ADMIN');
grant select, insert, update, delete on public.lesson_content to authenticated;

create policy settings_read_authenticated on public.site_settings
for select to authenticated using (true);
create policy settings_admin_manage on public.site_settings
for all to authenticated
using ((select public.current_app_role()) = 'ADMIN')
with check ((select public.current_app_role()) = 'ADMIN');
grant select, insert, update, delete on public.site_settings to authenticated;

create policy admin_state_admin_only on public.admin_state
for all to authenticated
using ((select public.current_app_role()) = 'ADMIN')
with check ((select public.current_app_role()) = 'ADMIN');
grant select, insert, update, delete on public.admin_state to authenticated;

create policy support_submit_public on public.support_messages
for insert to anon, authenticated
with check (
  char_length(trim(name)) >= 2
  and char_length(trim(email)) between 3 and 254
  and position('@' in email) > 1
  and char_length(trim(message)) between 10 and 5000
);
create policy support_admin_read on public.support_messages
for select to authenticated
using ((select public.current_app_role()) = 'ADMIN');
create policy support_admin_update on public.support_messages
for update to authenticated
using ((select public.current_app_role()) = 'ADMIN')
with check ((select public.current_app_role()) = 'ADMIN');
grant insert on public.support_messages to anon, authenticated;
grant select, update on public.support_messages to authenticated;

insert into public.site_settings (id, data)
values ('main', jsonb_build_object('rules', jsonb_build_object('completion', 10, 'perTenPercent', 1, 'improvement', 5, 'practicalApproved', 15), 'plans', '[]'::jsonb, 'announcements', '[]'::jsonb))
on conflict (id) do nothing;
insert into public.admin_state (id, data) values ('main', jsonb_build_object('audit', '[]'::jsonb, 'subscriptions', '[]'::jsonb)) on conflict (id) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('practicals', 'practicals', false, 15728640, array['image/jpeg','image/png','image/webp','image/heic','video/mp4','video/quicktime','video/webm'])
on conflict (id) do update set public = false, file_size_limit = 15728640, allowed_mime_types = excluded.allowed_mime_types;

create policy practical_upload_owner_insert on storage.objects
for insert to authenticated
with check (
  bucket_id = 'practicals'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
create policy practical_upload_owner_or_linked_read on storage.objects
for select to authenticated
using (
  bucket_id = 'practicals'
      and (
        (storage.foldername(name))[1] = (select auth.uid())::text
      or (
        (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      and ((select public.is_teacher_of(((storage.foldername(name))[1])::uuid)) or (select public.is_parent_of(((storage.foldername(name))[1])::uuid)))
    )
    or (select public.current_app_role()) = 'ADMIN'
  )
);
create policy practical_upload_owner_delete on storage.objects
for delete to authenticated
using (bucket_id = 'practicals' and (storage.foldername(name))[1] = (select auth.uid())::text);
