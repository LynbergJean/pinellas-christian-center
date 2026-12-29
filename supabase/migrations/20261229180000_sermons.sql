-- Sermon videos. YouTube hosts the video, and only its id is saved here.

create table public.sermons (
  id uuid primary key default gen_random_uuid(),
  youtube_id text not null unique check (youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
  title text not null check (char_length(title) between 1 and 200),
  preached_on date not null,
  created_at timestamptz not null default now()
);
create index on public.sermons (preached_on desc, created_at desc);

revoke all on public.sermons from anon, authenticated;
grant select on public.sermons to anon, authenticated;
grant insert (youtube_id, title, preached_on), update (youtube_id, title, preached_on), delete
  on public.sermons to authenticated;

alter table public.sermons enable row level security;

create policy "Anyone can see sermons"
  on public.sermons for select to anon, authenticated using (true);
create policy "Staff add sermons"
  on public.sermons for insert to authenticated
  with check ((select private.is_staff()));
create policy "Staff edit sermons"
  on public.sermons for update to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "Staff delete sermons"
  on public.sermons for delete to authenticated
  using ((select private.is_staff()));
