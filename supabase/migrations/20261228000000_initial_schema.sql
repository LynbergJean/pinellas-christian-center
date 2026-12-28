-- Pinellas Christian Center: starting schema.
--
-- The publishable key is visible in the browser, so anyone can call the
-- database directly. The grants and policies below are what keep it safe.
-- Checks in the website code are only there to give friendlier errors.

create type public.member_role as enum ('member', 'leader', 'admin');
create type public.announcement_category as enum ('general', 'service', 'event', 'birthday', 'rehearsal');
create type public.announcement_status as enum ('pending', 'published');
create type public.media_kind as enum ('audio', 'video', 'instagram');

-- Tables ---------------------------------------------------------------------

-- One row per account. Supabase keeps the email and password in auth.users.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 120),
  role public.member_role not null default 'member',
  created_at timestamptz not null default now()
);

create table public.groups (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null
);

insert into public.groups (slug, name) values
  ('women', 'Women''s Group'),
  ('men', 'Men''s Group'),
  ('children', 'Children''s Group');

create table public.group_members (
  group_id uuid not null references public.groups (id) on delete cascade,
  profile_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  primary key (group_id, profile_id)
);
create index on public.group_members (profile_id);

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 200),
  body text not null default '' check (char_length(body) <= 10000),
  category public.announcement_category not null default 'general',
  group_id uuid references public.groups (id) on delete restrict, -- null means everyone
  event_at timestamptz,
  status public.announcement_status not null default 'pending',
  author_id uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.announcements (status, created_at desc);
create index on public.announcements (group_id);
create index on public.announcements (author_id);

-- Uploaded files live in Storage and are referenced by path.
-- Instagram posts stay on Instagram; only the link is saved.
create table public.announcement_media (
  id uuid primary key default gen_random_uuid(),
  announcement_id uuid not null references public.announcements (id) on delete cascade,
  kind public.media_kind not null,
  storage_path text unique,
  instagram_url text,
  position smallint not null default 0,
  check (
    (kind = 'instagram' and instagram_url like 'https://www.instagram.com/%' and storage_path is null)
    or (kind <> 'instagram' and storage_path is not null and instagram_url is null)
  )
);
create index on public.announcement_media (announcement_id);

-- Helper functions -----------------------------------------------------------
-- These sit in a private schema so they can't be called through the API.

create schema private;
grant usage on schema private to anon, authenticated;

create function private.has_role(allowed public.member_role[])
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = any (allowed)
  );
$$;

-- Staff means a leader or an admin.
create function private.is_staff()
returns boolean
language sql stable security definer set search_path = ''
as $$ select private.has_role('{leader,admin}') $$;

create function private.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$ select private.has_role('{admin}') $$;

-- Give every new account a profile. The role always starts as 'member':
-- never read it from the sign-up data, which the visitor controls.
create function private.create_profile()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 120));
  return new;
end;
$$;

create trigger create_profile_after_sign_up
  after insert on auth.users
  for each row execute function private.create_profile();

create function private.touch_updated_at()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger touch_announcement
  before update on public.announcements
  for each row execute function private.touch_updated_at();

-- The only way to change a role from the website. Admins can't change their
-- own role, so the church can't lock itself out by accident.
create function public.set_member_role(member_id uuid, new_role public.member_role)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not private.is_admin() then
    raise exception 'Only an admin can change roles' using errcode = '42501';
  end if;
  if member_id = (select auth.uid()) then
    raise exception 'You cannot change your own role' using errcode = '42501';
  end if;
  update public.profiles set role = new_role where id = member_id;
  if not found then
    raise exception 'Member not found' using errcode = 'P0002';
  end if;
end;
$$;

-- Grants: which columns each kind of visitor may touch at all ----------------
-- anon = not logged in, authenticated = logged in.

revoke all on all tables in schema public from anon, authenticated;
revoke all on all functions in schema public from public, anon, authenticated;
revoke all on all functions in schema private from public, anon, authenticated;

grant select on public.groups, public.announcements, public.announcement_media to anon, authenticated;
grant select on public.profiles, public.group_members to authenticated;

grant update (full_name) on public.profiles to authenticated;
grant insert (group_id), delete on public.group_members to authenticated;
grant insert (title, body, category, group_id, event_at, status) on public.announcements to authenticated;
grant update (title, body, category, group_id, event_at, status) on public.announcements to authenticated;
grant delete on public.announcements to authenticated;
grant insert (announcement_id, kind, storage_path, instagram_url, position), delete
  on public.announcement_media to authenticated;

grant execute on function public.set_member_role to authenticated;
grant execute on function private.has_role, private.is_staff, private.is_admin to anon, authenticated;

-- Policies: which rows they may touch ----------------------------------------

alter table public.profiles enable row level security;
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.announcements enable row level security;
alter table public.announcement_media enable row level security;

create policy "Members see their own profile, admins see all"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));
create policy "Members edit their own profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "Anyone can see the groups"
  on public.groups for select to anon, authenticated using (true);

create policy "Members see their own groups, admins see all"
  on public.group_members for select to authenticated
  using (profile_id = (select auth.uid()) or (select private.is_admin()));
create policy "Members join groups themselves"
  on public.group_members for insert to authenticated
  with check (profile_id = (select auth.uid()));
create policy "Members leave groups themselves"
  on public.group_members for delete to authenticated
  using (profile_id = (select auth.uid()));

create policy "Anyone reads published, authors read their own, staff read all"
  on public.announcements for select to anon, authenticated
  using (status = 'published' or author_id = (select auth.uid()) or (select private.is_staff()));
create policy "Staff publish directly, members submit for approval"
  on public.announcements for insert to authenticated
  with check (author_id = (select auth.uid()) and (status = 'pending' or (select private.is_staff())));
create policy "Staff edit any, members edit their own until approved"
  on public.announcements for update to authenticated
  using ((select private.is_staff()) or (author_id = (select auth.uid()) and status = 'pending'))
  with check ((select private.is_staff()) or (author_id = (select auth.uid()) and status = 'pending'));
create policy "Staff delete any, members delete their own"
  on public.announcements for delete to authenticated
  using ((select private.is_staff()) or author_id = (select auth.uid()));

-- The inner query follows the announcements policies above, so media is
-- visible exactly when its announcement is.
create policy "Media is visible with its announcement"
  on public.announcement_media for select to anon, authenticated
  using (exists (select 1 from public.announcements a where a.id = announcement_id));
create policy "Staff attach media"
  on public.announcement_media for insert to authenticated
  with check ((select private.is_staff()));
create policy "Staff remove media"
  on public.announcement_media for delete to authenticated
  using ((select private.is_staff()));

-- File storage ---------------------------------------------------------------
-- Public bucket: anyone who has a file's link can play it, and file names are
-- random. 50 MB is the largest file the Supabase free plan accepts.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'announcement-media', 'announcement-media', true, 52428800,
  array['audio/ogg', 'audio/mpeg', 'audio/mp4', 'audio/aac', 'video/mp4', 'video/quicktime', 'video/webm']
);

create policy "Staff list announcement files"
  on storage.objects for select to authenticated
  using (bucket_id = 'announcement-media' and (select private.is_staff()));
create policy "Staff upload announcement files"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'announcement-media' and (select private.is_staff()));
create policy "Staff delete announcement files"
  on storage.objects for delete to authenticated
  using (bucket_id = 'announcement-media' and (select private.is_staff()));
