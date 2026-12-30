-- Videos from places other than YouTube, such as Facebook.
-- A video now has either youtube_id or link, never both. Rows already here don't change.

alter table public.sermons
  alter column youtube_id drop not null,
  add column link text unique check (link ~ '^https://' and char_length(link) <= 2000),
  add check (num_nonnulls(youtube_id, link) = 1);

grant insert (link), update (link) on public.sermons to authenticated;
