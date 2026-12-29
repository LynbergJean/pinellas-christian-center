-- Lets one announcement be written in more than one language.
--
-- title and body hold the text as first written, and "language" says which
-- language that is. translations holds the others, like this:
--   { "en": { "title": "Sunday service", "body": "Join us at 10." } }

alter table public.announcements
  add column language text not null default 'ht' check (language ~ '^[a-z]{2}$'),
  add column translations jsonb not null default '{}'
    check (jsonb_typeof(translations) = 'object' and char_length(translations::text) <= 50000);

grant insert (language, translations), update (language, translations)
  on public.announcements to authenticated;
