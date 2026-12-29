-- Messages people send from the Connect page.
-- Anyone can send one. Only staff (leaders and admins) can read them.

create table public.connect_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) between 3 and 254),
  phone text check (char_length(phone) <= 30),
  message text not null check (char_length(message) between 1 and 2000),
  created_at timestamptz not null default now()
);

revoke all on public.connect_messages from anon, authenticated;
grant insert (name, email, phone, message)
  on public.connect_messages to anon, authenticated;
grant select on public.connect_messages to authenticated;

alter table public.connect_messages enable row level security;

create policy "Anyone can send a message"
  on public.connect_messages for insert to anon, authenticated
  with check (true);
create policy "Only staff read messages"
  on public.connect_messages for select to authenticated
  using ((select private.is_staff()));