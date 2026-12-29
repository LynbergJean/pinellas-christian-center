-- The church calendar.
--
-- An event either happens every week (weekday is set) or once (event_date is
-- set), never both. Times are what the clock on the church's wall says, so they
-- stay right when daylight saving time starts and ends.
--
-- title, body, language and translations work the same way as in announcements.

create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 200),
  body text not null default '' check (char_length(body) <= 2000),
  language text not null default 'ht' check (language ~ '^[a-z]{2}$'),
  translations jsonb not null default '{}'
    check (jsonb_typeof(translations) = 'object' and char_length(translations::text) <= 20000),
  weekday smallint check (weekday between 0 and 6), -- 0 is Sunday
  event_date date,
  start_time time not null,
  end_time time check (end_time > start_time),
  created_at timestamptz not null default now(),
  check (num_nonnulls(weekday, event_date) = 1)
);
create index on public.events (event_date);

revoke all on public.events from anon, authenticated;
grant select on public.events to anon, authenticated;
grant insert (title, body, language, translations, weekday, event_date, start_time, end_time),
  update (title, body, language, translations, weekday, event_date, start_time, end_time),
  delete
  on public.events to authenticated;

alter table public.events enable row level security;

create policy "Anyone can see the calendar"
  on public.events for select to anon, authenticated using (true);
create policy "Staff add events"
  on public.events for insert to authenticated
  with check ((select private.is_staff()));
create policy "Staff edit events"
  on public.events for update to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "Staff delete events"
  on public.events for delete to authenticated
  using ((select private.is_staff()));
